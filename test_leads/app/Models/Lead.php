<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\FollowUp;

class Lead extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'email',
        'phone',
        'source',
        'status',
    ];
    public function followUps(): HasMany
    {
        return $this->hasMany(FollowUp::class);
    }
}
