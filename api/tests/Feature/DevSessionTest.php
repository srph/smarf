<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

use App\Console\Commands\DevSession;
use App\Models\Board;
use App\Models\Hero;
use App\Models\User;

class DevSessionTest extends TestCase
{
    // Tests run against the local MySQL database, so roll back instead of refreshing it.
    use DatabaseTransactions;

    public function test_it_refuses_to_run_outside_the_local_environment()
    {
        $users = User::count();

        $this->artisan('dev:session')->assertFailed();

        $this->assertSame($users, User::count());
    }

    public function test_the_printed_token_signs_in_a_new_demo_user_with_two_boards()
    {
        $this->runningLocally();

        $token = $this->printedToken('dev-session-test');

        $user = User::where('discord_username', 'dev-session-test')->sole();
        $this->assertSame('dev:dev-session-test', $user->discord_id);

        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.id', $user->id);

        $boards = $this->withToken($token)->getJson('/api/boards')->assertOk()->json('boards');
        $this->assertEqualsCanonicalizing(['Hero grid', 'Picks'], array_column($boards, 'name'));

        // The grid places every Dota hero once, like the Default start.
        $grid = Board::where('user_id', $user->id)->where('name', 'Hero grid')->sole();
        $this->assertTrue($grid->is_favorite);
        $this->assertSame(Hero::where('game', 'dota')->count(), $grid->categories->sum(fn ($category) => $category->heroes->count()));

        $picks = Board::where('user_id', $user->id)->where('name', 'Picks')->sole();
        $this->assertTrue($picks->is_public);
    }

    public function test_a_second_run_reuses_the_user_and_revokes_the_first_token()
    {
        $this->runningLocally();

        $first = $this->printedToken('dev-session-test');
        $second = $this->printedToken('dev-session-test');

        $user = User::where('discord_username', 'dev-session-test')->sole();
        $this->assertSame(2, $user->boards()->count());
        $this->assertSame(1, $user->tokens()->where('name', DevSession::TOKEN_NAME)->count());

        $this->withToken($first)->getJson('/api/auth/me')->assertUnauthorized();
        Auth::forgetGuards();
        $this->withToken($second)->getJson('/api/auth/me')->assertOk();
    }

    public function test_an_existing_user_is_signed_in_without_being_given_demo_data()
    {
        $this->runningLocally();
        $user = User::factory()->create(['discord_username' => 'real-user', 'name' => 'Real User']);

        $token = $this->printedToken('real-user');

        $this->assertSame('Real User', $user->refresh()->name);
        $this->assertSame(0, $user->boards()->count());
        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.id', $user->id);
    }

    private function runningLocally(): void
    {
        $this->app->detectEnvironment(fn () => 'local');
    }

    private function printedToken(string $username): string
    {
        $this->assertSame(0, Artisan::call('dev:session', ['username' => $username]));
        // A buffered test output has no stderr, so the "created" notice precedes the token here.
        $lines = explode("\n", trim(Artisan::output()));

        // The guard keeps the user it found, so the next request must read its token afresh.
        Auth::forgetGuards();

        return (string) end($lines);
    }
}
