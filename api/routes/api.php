<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BoardsController;
use App\Http\Controllers\CategoriesController;
use App\Http\Controllers\DiscordAuthController;
use App\Http\Controllers\HeroesController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::post('auth/discord', [DiscordAuthController::class, 'login']);
Route::middleware('auth:api')->get('auth/me', [AuthController::class, 'me']);
Route::get('heroes', [HeroesController::class, 'index']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Signed out too: the owner, or anyone when the board is public (BoardsController::show checks).
Route::get('boards/{board}', [BoardsController::class, 'show']);

Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    Route::get('users', [AdminController::class, 'users']);
    Route::get('boards', [AdminController::class, 'boards']);
});

Route::middleware('auth:api')->group(function () {
    Route::get('boards', [BoardsController::class, 'index']);
    Route::post('boards', [BoardsController::class, 'store']);

    // The owner, or anyone signed in when the board is public (BoardsController::duplicate checks).
    Route::post('boards/{board}/duplicate', [BoardsController::class, 'duplicate']);

    Route::middleware('board.own')->group(function () {
        Route::put('boards/{board}', [BoardsController::class, 'update']);
        Route::put('boards/{board}/favorite', [BoardsController::class, 'favorite']);
        Route::put('boards/{board}/public', [BoardsController::class, 'publish']);
        Route::delete('boards/{board}', [BoardsController::class, 'destroy']);
        Route::post('boards/{board}/categories', [CategoriesController::class, 'store']);
    });


    Route::middleware('category.own')->group(function () {
        Route::put('categories/{category}', [CategoriesController::class, 'update']);
        Route::put('categories/{category}/move', [CategoriesController::class, 'move']);
        Route::put('categories/{category}/resize', [CategoriesController::class, 'resize']);
        Route::delete('categories/{category}', [CategoriesController::class, 'destroy']);

        Route::post('categories/{category}/heroes', [HeroesController::class, 'insert']);
        Route::put('categories/{category}/heroes/{hero}', [HeroesController::class, 'reorder']);
        Route::delete('categories/{category}/heroes/{hero}', [HeroesController::class, 'remove']);
    });
});
