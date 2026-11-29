<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

use App\Models\Board;
use App\Models\Category;
use App\Models\User;

class AdminTest extends TestCase
{
    // Tests run against the local MySQL database, so roll back instead of refreshing it.
    use DatabaseTransactions;

    public function test_me_says_whether_the_user_is_the_admin()
    {
        Sanctum::actingAs($this->admin(), ['*'], 'api');
        $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.is_admin', true);

        Sanctum::actingAs(User::factory()->create(), ['*'], 'api');
        $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.is_admin', false);
    }

    public function test_lists_the_newest_users_with_their_board_counts()
    {
        Sanctum::actingAs($this->admin(), ['*'], 'api');

        $older = User::factory()->create(['created_at' => now()->addDay()]);
        $newer = User::factory()->create(['created_at' => now()->addDays(2)]);
        Board::factory()->count(2)->create(['user_id' => $older->id]);

        $users = $this->getJson('/api/admin/users')->assertOk()->json('users');

        $this->assertSame([$newer->id, $older->id], array_slice(array_column($users, 'id'), 0, 2));
        $this->assertSame(0, $users[0]['boards_count']);
        $this->assertSame(2, $users[1]['boards_count']);
    }

    public function test_lists_everyones_newest_boards_with_their_owners()
    {
        Sanctum::actingAs($this->admin(), ['*'], 'api');

        $owner = User::factory()->create(['discord_username' => 'pudge']);
        $private = Board::factory()->create(['user_id' => $owner->id, 'created_at' => now()->addDay()]);
        $public = Board::factory()->create(['user_id' => $owner->id, 'is_public' => true, 'created_at' => now()->addDays(2)]);
        Category::factory()->create(['board_id' => $private->id]);

        $boards = $this->getJson('/api/admin/boards')->assertOk()->json('boards');

        $this->assertSame([$public->id, $private->id], array_slice(array_column($boards, 'id'), 0, 2));
        $this->assertSame('pudge', $boards[1]['owner']['discord_username']);
        $this->assertSame(1, $boards[1]['categories_count']);
        $this->assertSame(0, $boards[1]['heroes_count']);
        $this->assertArrayNotHasKey('email', $boards[1]['owner']);
    }

    public function test_hides_the_admin_lists_from_everyone_else()
    {
        $this->getJson('/api/admin/users')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(), ['*'], 'api');
        $this->getJson('/api/admin/users')->assertNotFound();
        $this->getJson('/api/admin/boards')->assertNotFound();
    }

    private function admin(): User
    {
        // The admin may already exist in the local database; the transaction rolls this back either way.
        return User::firstWhere('email', User::ADMIN_EMAIL) ?? User::factory()->create(['email' => User::ADMIN_EMAIL]);
    }
}
