<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Traits\Uuid;
use App\Models\Board;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, Uuid;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'discord_id',
        'discord_username',
        'discord_global_name',
        'name',
        'email',
        'avatar',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    /**
     * Indicates if the model's ID is auto-incrementing.
     *
     * @var bool
     */
    public $incrementing = false;

    /**
     * The data type of the auto-incrementing ID.
     *
     * @var string
     */
    protected $keyType = 'string';

    /**
     * Who can open the admin page. One email for now, not a role. Discord only gives us an email it has verified, so
     * nobody else can sign in with it.
     */
    public const ADMIN_EMAIL = 'seraphipod@gmail.com';

    public function isAdmin(): bool
    {
        return $this->email === self::ADMIN_EMAIL;
    }

    /**
     * Sent with auth/me only (append('is_admin')), so the UI knows whether to show the admin page.
     */
    public function getIsAdminAttribute(): bool
    {
        return $this->isAdmin();
    }

    /**
     * Check if user owns the board
     * 
     * @return boolean
     */
    public function ownsBoard(Board $board)
    {
        return $this->boards()->where('id', $board->id)->exists();
    }

    public function boards()
    {
        return $this->hasMany(Board::class);
    }
}
