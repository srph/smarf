<?php

namespace App\Http\Controllers;

use App\Models\Board;
use App\Models\User;

/**
 * The admin page's lists: the newest users and boards. Behind the `admin` middleware.
 */
class AdminController extends Controller
{
    private const LIMIT = 50;

    public function users()
    {
        return response()->json([
            'users' => User::withCount('boards')
                ->latest()
                ->take(self::LIMIT)
                ->get()
        ]);
    }

    public function boards()
    {
        return response()->json([
            // Everyone's boards, private ones too.
            'boards' => Board::with('owner:id,name,avatar,discord_username,discord_global_name')
                ->withCount([
                    'categories',
                    // As in BoardsController::index: each category_hero row is one hero placed on the board.
                    'categories as heroes_count' => fn ($query) => $query->join('category_hero', 'category_hero.category_id', '=', 'categories.id')
                ])
                ->latest()
                ->take(self::LIMIT)
                ->get()
        ]);
    }
}
