<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Hero;

/**
 * Deadlock boards: a board is for one game, and holds only that game's heroes. Deadlock heroes have no attribute.
 * Their thumbnails are the wiki's gloat portraits (deadlock.wiki/Category:Gloat_Portraits), copied into the UI's
 * public/heroes/deadlock, so the paths are the UI's own.
 */
return new class extends Migration
{
    // The 44 playable heroes (deadlock.wiki/Heroes), without Hero Labs or unused ones.
    protected $heroes = [
        'Abrams' => 'abrams',
        'Apollo' => 'apollo',
        'Baba' => 'baba',
        'Bebop' => 'bebop',
        'Billy' => 'billy',
        'Calico' => 'calico',
        'Celeste' => 'celeste',
        'Deadman Danny' => 'deadman-danny',
        'Drifter' => 'drifter',
        'Dynamo' => 'dynamo',
        'Graves' => 'graves',
        'Grey Talon' => 'grey-talon',
        'Haze' => 'haze',
        'Holliday' => 'holliday',
        'Infernus' => 'infernus',
        'Ivy' => 'ivy',
        'Kelvin' => 'kelvin',
        'Lady Geist' => 'lady-geist',
        'Lash' => 'lash',
        'McGinnis' => 'mcginnis',
        'Mina' => 'mina',
        'Mirage' => 'mirage',
        'Mo & Krill' => 'mo-and-krill',
        'Nurse Harrow' => 'nurse-harrow',
        'Paige' => 'paige',
        'Paradox' => 'paradox',
        'Pocket' => 'pocket',
        'Rat King' => 'rat-king',
        'Rem' => 'rem',
        'Seven' => 'seven',
        'Shiv' => 'shiv',
        'Silver' => 'silver',
        'Sinclair' => 'sinclair',
        'Solomon' => 'solomon',
        'The Doorman' => 'the-doorman',
        'Venator' => 'venator',
        'Victor' => 'victor',
        'Vindicta' => 'vindicta',
        'Violet' => 'violet',
        'Viscous' => 'viscous',
        'Vyper' => 'vyper',
        'Warden' => 'warden',
        'Wraith' => 'wraith',
        'Yamato' => 'yamato',
    ];

    public function up()
    {
        Schema::table('heroes', function (Blueprint $table) {
            $table->enum('game', ['dota', 'deadlock'])->default('dota')->after('id');
        });
        DB::statement("ALTER TABLE heroes MODIFY attribute ENUM('strength', 'agility', 'intelligence', 'universal') NULL");

        // Every board so far is a Dota board.
        Schema::table('boards', function (Blueprint $table) {
            $table->enum('game', ['dota', 'deadlock'])->default('dota')->after('name');
        });

        collect($this->heroes)->each(fn ($file, $name) => Hero::firstOrCreate(
            ['game' => 'deadlock', 'name' => $name],
            ['attribute' => null, 'thumbnail' => "/heroes/deadlock/{$file}.webp"]
        ));
    }

    public function down()
    {
        $boards = DB::table('boards')->where('game', 'deadlock')->pluck('id');
        $categories = DB::table('categories')->whereIn('board_id', $boards)->pluck('id');
        DB::table('category_hero')->whereIn('category_id', $categories)->delete();
        DB::table('categories')->whereIn('id', $categories)->delete();
        DB::table('boards')->whereIn('id', $boards)->delete();
        DB::table('heroes')->where('game', 'deadlock')->delete();

        Schema::table('boards', fn (Blueprint $table) => $table->dropColumn('game'));
        DB::statement("ALTER TABLE heroes MODIFY attribute ENUM('strength', 'agility', 'intelligence', 'universal') NOT NULL");
        Schema::table('heroes', fn (Blueprint $table) => $table->dropColumn('game'));
    }
};
