<?php
namespace App\Services;

use App\Models\Lead;

use App\Models\Followup;
use Illuminate\Database\Eloquent\Collection;
class LeadService
{
    public function getAllLeads() : Collection
    {
        return Lead::select('id', 'name', 'email','status')->latest()->get();
    }
    public function createLead(array $data): Lead
    {
        $data['status'] = 'new';
        return Lead::create($data);
    }
    public function UpdateStatus(Lead $lead, string $status): Lead
    {
        $lead->update(['status' => $status]);
        return $lead;
    }
    public function addFollowUp(Lead $lead,array $data)
    {
        return $lead->FollowUps()->create($data);
    }
    public function getLeadDetails(Lead $lead): Lead
    {
        return $lead->load('followUps');
    }

}