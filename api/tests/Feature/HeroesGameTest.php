<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

use App\Models\Board;
use App\Models\Category;
use App\Models\Hero;
use App\Models\User;

/** A board holds only its own game's heroes, whether they're added or moved in. */
class HeroesGameTest extends TestCase
{
    // Tests run against the local MySQL database, so roll back instead of refreshing it.
    use DatabaseTransactions;

    public function test_adds_a_hero_of_the_boards_game()
    {
        $user = $this->signIn();
        $category = $this->categoryFor($user, 'deadlock');

        $this->postJson("/api/categories/{$category->id}/heroes", $this->insert($this->hero('deadlock', 'Haze')))
            ->assertOk()
            ->assertJsonPath('hero.name', 'Haze');
    }

    public function test_rejects_a_hero_from_another_game()
    {
        $user = $this->signIn();
        $deadlock = $this->categoryFor($user, 'deadlock');
        $dota = $this->categoryFor($user, 'dota');

        $this->postJson("/api/categories/{$deadlock->id}/heroes", $this->insert($this->hero('dota', 'Axe')))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('hero_id');
        $this->postJson("/api/categories/{$dota->id}/heroes", $this->insert($this->hero('deadlock', 'Haze')))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('hero_id');
    }

    public function test_moves_a_hero_only_within_its_board()
    {
        $user = $this->signIn();
        $from = $this->categoryFor($user, 'dota');
        $sibling = Category::factory()->create(['board_id' => $from->board_id]);
        $elsewhere = $this->categoryFor($user, 'deadlock');

        $pivot = Str::orderedUuid()->toString();
        $from->heroes()->attach($this->hero('dota', 'Axe')->id, ['id' => $pivot, 'order' => 1]);

        $move = fn (Category $to) => $this->putJson("/api/categories/{$from->id}/heroes/{$pivot}", [
            'from_category_height' => 61,
            'to_category_id' => $to->id,
            'to_category_height' => 114,
            'hero_order' => 1
        ]);

        $move($elsewhere)->assertUnprocessable()->assertJsonValidationErrors('to_category_id');
        $move($sibling)->assertOk();
        $this->assertSame(['Axe'], $sibling->heroes()->pluck('name')->all());
    }

    private function signIn(): User
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user, ['*'], 'api');

        return $user;
    }

    private function categoryFor(User $user, string $game): Category
    {
        $board = Board::factory()->create(['user_id' => $user->id, 'game' => $game]);

        return Category::factory()->create(['board_id' => $board->id]);
    }

    private function hero(string $game, string $name): Hero
    {
        return Hero::where(['game' => $game, 'name' => $name])->firstOrFail();
    }

    private function insert(Hero $hero): array
    {
        return ['hero_id' => $hero->id, 'hero_order' => 1024, 'category_height' => 114];
    }
}
