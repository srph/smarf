<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

use App\Models\Board;
use App\Models\Category;
use App\Models\Hero;
use App\Models\User;

/**
 * Sign-in is Discord-only, which an agent or a script cannot complete. This prints a Sanctum token for a local user
 * instead, so signed-in pages can be opened without adding a login route.
 */
class DevSession extends Command
{
    protected $signature = 'dev:session {username=dev : A Discord username; created as a demo user when no such user exists}';

    protected $description = 'Print a token that signs in a local user (local environment only)';

    /** The token's name. A new run revokes the user's earlier ones, so they don't pile up. */
    public const TOKEN_NAME = 'dev:session';

    // The Default start's layout (ui/src/routes/app.boards.new/starts): five heroes a row, 32px apart.
    private const WIDTH = 448;
    private const GAP = 32;
    // A category card's header, above its hero tray. A category's `height` is the tray's alone.
    private const HEADER_HEIGHT = 36;

    public function handle(): int
    {
        if (!app()->isLocal()) {
            $this->error('dev:session only runs when APP_ENV=local.');

            return self::FAILURE;
        }

        $username = (string) $this->argument('username');

        // An existing user is signed in as-is and never modified.
        $user = User::firstWhere('discord_username', $username) ?? $this->createDemoUser($username);

        $user->tokens()->where('name', self::TOKEN_NAME)->delete();
        $token = $user->createToken(self::TOKEN_NAME)->plainTextToken;

        // Only the token goes to stdout, so `$(... artisan dev:session)` is usable as a bearer token.
        $this->line($token);

        return self::SUCCESS;
    }

    /**
     * A user with two boards: a starred one in the Default start's layout, and a public one with coloured categories
     * and an empty one. Its Discord id isn't a number, so it can never be a real Discord account's.
     */
    private function createDemoUser(string $username): User
    {
        $user = DB::transaction(function () use ($username) {
            $user = User::create([
                'discord_id' => "dev:{$username}",
                'discord_username' => $username,
                'name' => Str::headline($username),
            ]);

            $heroes = Hero::where('game', 'dota')->orderBy('name')->get()->groupBy('attribute');

            $grid = Board::create([
                'user_id' => $user->id,
                'name' => 'Hero grid',
                'is_favorite' => true,
                'favorited_at' => now(),
            ]);

            $top = 0;
            foreach ([['Strength', 'Agility'], ['Intelligence', 'Universal']] as $row) {
                $bottom = 0;
                foreach ($row as $i => $name) {
                    $category = $this->createCategory($grid, $name, $heroes[strtolower($name)], $i * (self::WIDTH + self::GAP), $top);
                    $bottom = max($bottom, $category->height);
                }
                $top += self::HEADER_HEIGHT + $bottom + self::GAP;
            }

            $picks = Board::create(['user_id' => $user->id, 'name' => 'Picks', 'is_public' => true]);

            $this->createCategory($picks, 'Carry', $heroes['agility']->take(4), 0, 0, 'red');
            $this->createCategory($picks, 'Support', $heroes['intelligence']->take(4), self::WIDTH + self::GAP, 0, 'blue');
            $this->createCategory($picks, 'Later', collect(), 0, self::HEADER_HEIGHT + $this->trayHeight(4) + self::GAP);

            return $user;
        });

        $this->output->getErrorStyle()->writeln("Created demo user {$username} with two boards.");

        return $user;
    }

    /** A category as POST /boards makes one: as tall as its heroes need, with them in order. */
    private function createCategory(Board $board, string $name, Collection $heroes, int $x, int $y, ?string $color = null): Category
    {
        $category = Category::create([
            'board_id' => $board->id,
            'name' => $name,
            'x_position' => $x,
            'y_position' => $y,
            'width' => self::WIDTH,
            'height' => $this->trayHeight($heroes->count()),
            'color' => $color,
        ]);

        DB::table('category_hero')->insert(
            $heroes->values()->map(fn (Hero $hero, int $i) => [
                'id' => Str::orderedUuid()->toString(),
                'category_id' => $category->id,
                'hero_id' => $hero->id,
                'order' => ($i + 1) * 1024,
            ])->all()
        );

        return $category;
    }

    /** The UI's getCategoryHeight: rows of 53px (one cell is kept for a new hero), plus 8px of padding. */
    private function trayHeight(int $heroCount): int
    {
        return 53 * (int) ceil(($heroCount + 1) / 5) + 8;
    }
}
