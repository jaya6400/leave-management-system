<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeaveBalance extends Model
{
    protected $fillable = ['user_id', 'leave_type_id', 'year', 'total_days', 'used_days'];

    protected $appends = ['remaining_days'];

    public function user()      { return $this->belongsTo(User::class); }
    public function leaveType() { return $this->belongsTo(LeaveType::class); }

    public function getRemainingDaysAttribute(): int
    {
        return $this->total_days - $this->used_days;
    }
}
