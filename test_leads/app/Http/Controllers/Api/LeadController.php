<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LeadService;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Exception;

class LeadController extends Controller
{
    protected LeadService $leadService;

    public function __construct(LeadService $leadService)
    {
        $this->leadService = $leadService;
    }

    public function index(): JsonResponse
    {
        try {
            $leads = $this->leadService->getAllLeads();
            return response()->json(['success' => true, 'data' => $leads], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed To fetch Leads'], 500);
        }
    }

    public function store(Request $request): JsonResponse
    { 
            $validatedData = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|unique:leads,email',
                'phone' => 'nullable|string|max:20',
                'source' => 'required|in:google,facebook,referral',
            ]);
        try {
            $lead = $this->leadService->createLead($validatedData);
            return response()->json(['success' => true, 'data' => $lead, 'message' => 'Lead Created Successfully'], 201);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
    public function updateStatus(Request $request, Lead $lead): JsonResponse
    {
        $validatedData = $request->validate([
            'status' => 'required|in:contacted,qualified,lost',
        ]);
        try {
            $updatedLead = $this->leadService->UpdateStatus($lead, $validatedData['status']);
            return response()->json(['success' => true, 'data' => $updatedLead, 'message' => 'Lead Status Updated Successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed To Update Lead Status'], 500);
        }
    }
    public function addFollowUp(Request $request, Lead $lead): JsonResponse
    {
        $validatedData = $request->validate([
            'followup_date' => 'required|date',
            'notes' => 'required|string',
        ]);

        try {
            $payload = [
                'followup_date' => $validatedData['followup_date'],
                'follow_up_notes' => $validatedData['notes'],
            ];

            $followUp = $this->leadService->addFollowUp($lead, $payload);
            return response()->json(['success' => true, 'data' => $followUp, 'message' => 'Follow-Up Added Successfully'], 201);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed To Add Follow-Up'], 500);
        }
    }
    public function show(Lead $lead): JsonResponse
    {
        try {
            $leadDetails = $this->leadService->getLeadDetails($lead);
            return response()->json(['success' => true, 'data' => $leadDetails, 'message' => 'Lead Details Fetched Successfully'], 200);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
