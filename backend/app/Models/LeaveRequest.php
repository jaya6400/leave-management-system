<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeaveRequest extends Model
{
    protected $fillable = [
        'user_id', 'leave_type_id', 'start_date', 'end_date',
        'days_requested', 'reason', 'status', 'admin_note',
        'reviewed_by', 'reviewed_at',
    ];

    protected $casts = [
        'start_date'  => 'date',
        'end_date'    => 'date',
        'reviewed_at' => 'datetime',
    ];

    public function user()      { return $this->belongsTo(User::class); }
    public function leaveType() { return $this->belongsTo(LeaveType::class); }
    public function reviewer()  { return $this->belongsTo(User::class, 'reviewed_by'); }

    public function isPending():  bool { return $this->status === 'PENDING'; }
    public function isApproved(): bool { return $this->status === 'APPROVED'; }
    public function isRejected(): bool { return $this->status === 'REJECTED'; }
}
