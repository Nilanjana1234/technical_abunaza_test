<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;;

class FollowUp extends Model
{
    use HasFactory;

    protected $table = 'leads_follow_ups';
    protected $fillable = ['lead_id', 'followup_date', 'follow_up_notes', 'note'];

    protected $casts = [
        'followup_date' => 'date',
    ];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
