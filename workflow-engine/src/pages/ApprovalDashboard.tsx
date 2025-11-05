import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Link } from 'react-router-dom'
import { 
  ArrowLeft, CheckCircle, XCircle, Clock, MessageSquare, 
  Eye, Edit, AlertCircle, Filter, Search 
} from 'lucide-react'
import { supabase } from '../lib/supabase'

interface ApprovalDashboardProps {
  user: User
}

interface ApprovalWorkflow {
  id: string
  workflow_id: string
  workflow_name: string
  execution_id: string
  user_id: string
  user_email: string
  approval_status: string
  approval_data: any
  approval_notes: string
  created_at: string
  updated_at: string
  reviews: HumanReview[]
}

interface HumanReview {
  id: string
  reviewer_id: string
  reviewer_email: string
  review_type: string
  review_content: string
  changes_made: any
  created_at: string
}

export default function ApprovalDashboard({ user }: ApprovalDashboardProps) {
  const [approvals, setApprovals] = useState<ApprovalWorkflow[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('pending')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedApproval, setSelectedApproval] = useState<ApprovalWorkflow | null>(null)
  const [reviewText, setReviewText] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    loadApprovals()
  }, [filterStatus])

  const loadApprovals = async () => {
    try {
      setLoading(true)

      // Load approval workflows
      let query = supabase
        .from('approval_workflows')
        .select('*')
        .order('created_at', { ascending: false })

      if (filterStatus !== 'all') {
        query = query.eq('approval_status', filterStatus)
      }

      const { data: approvalsData, error } = await query

      if (error) throw error

      if (!approvalsData) {
        setApprovals([])
        return
      }

      // Enrich with workflow names and user emails
      const enrichedApprovals: ApprovalWorkflow[] = await Promise.all(
        approvalsData.map(async (approval) => {
          // Get workflow name
          const { data: workflow } = await supabase
            .from('workflows')
            .select('name')
            .eq('id', approval.workflow_id)
            .single()

          // Get user email
          const { data: { user: userAuth } } = await supabase.auth.admin.getUserById(approval.user_id)

          // Get reviews
          const { data: reviews } = await supabase
            .from('human_reviews')
            .select('*')
            .eq('approval_workflow_id', approval.id)
            .order('created_at', { ascending: false })

          const enrichedReviews = await Promise.all(
            (reviews || []).map(async (review) => {
              const { data: { user: reviewer } } = await supabase.auth.admin.getUserById(review.reviewer_id)
              return {
                ...review,
                reviewer_email: reviewer?.email || 'Unknown'
              }
            })
          )

          return {
            ...approval,
            workflow_name: workflow?.name || 'Unknown Workflow',
            user_email: userAuth?.email || 'Unknown',
            reviews: enrichedReviews
          }
        })
      )

      setApprovals(enrichedApprovals)
    } catch (err) {
      console.error('Error loading approvals:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (approvalId: string) => {
    try {
      const { error } = await supabase
        .from('approval_workflows')
        .update({
          approval_status: 'approved',
          approver_id: user.id,
          approved_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', approvalId)

      if (error) throw error

      // Add review
      await supabase
        .from('human_reviews')
        .insert({
          approval_workflow_id: approvalId,
          reviewer_id: user.id,
          review_type: 'approve',
          review_content: 'Approved'
        })

      loadApprovals()
      setSelectedApproval(null)
    } catch (err) {
      console.error('Error approving:', err)
      alert('Failed to approve')
    }
  }

  const handleReject = async (approvalId: string) => {
    if (!reviewText) {
      alert('Please provide a reason for rejection')
      return
    }

    try {
      const { error } = await supabase
        .from('approval_workflows')
        .update({
          approval_status: 'rejected',
          approver_id: user.id,
          approval_notes: reviewText,
          approved_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', approvalId)

      if (error) throw error

      // Add review
      await supabase
        .from('human_reviews')
        .insert({
          approval_workflow_id: approvalId,
          reviewer_id: user.id,
          review_type: 'reject',
          review_content: reviewText
        })

      loadApprovals()
      setSelectedApproval(null)
      setReviewText('')
    } catch (err) {
      console.error('Error rejecting:', err)
      alert('Failed to reject')
    }
  }

  const handleAddComment = async (approvalId: string) => {
    if (!reviewText) return

    try {
      setSubmittingReview(true)

      await supabase
        .from('human_reviews')
        .insert({
          approval_workflow_id: approvalId,
          reviewer_id: user.id,
          review_type: 'comment',
          review_content: reviewText
        })

      setReviewText('')
      loadApprovals()
    } catch (err) {
      console.error('Error adding comment:', err)
      alert('Failed to add comment')
    } finally {
      setSubmittingReview(false)
    }
  }

  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch = approval.workflow_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          approval.user_email.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const statusCounts = {
    pending: approvals.filter(a => a.approval_status === 'pending').length,
    approved: approvals.filter(a => a.approval_status === 'approved').length,
    rejected: approvals.filter(a => a.approval_status === 'rejected').length,
    in_review: approvals.filter(a => a.approval_status === 'in_review').length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading approval queue...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-white">Human-in-the-Loop Approval Dashboard</h1>
          </div>
        </div>
      </nav>

      <div className="p-8">
        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-yellow-400" />
              <span className="text-sm font-medium text-gray-400">Pending</span>
            </div>
            <div className="text-3xl font-bold text-white">{statusCounts.pending}</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-sm font-medium text-gray-400">Approved</span>
            </div>
            <div className="text-3xl font-bold text-white">{statusCounts.approved}</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="text-sm font-medium text-gray-400">Rejected</span>
            </div>
            <div className="text-3xl font-bold text-white">{statusCounts.rejected}</div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <AlertCircle className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium text-gray-400">In Review</span>
            </div>
            <div className="text-3xl font-bold text-white">{statusCounts.in_review}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-8">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search workflows..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in_review">In Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Approval Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredApprovals.map((approval) => (
            <div key={approval.id} className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{approval.workflow_name}</h3>
                  <p className="text-sm text-gray-400">
                    Requested by {approval.user_email}
                  </p>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded ${
                  approval.approval_status === 'pending' ? 'bg-yellow-600/20 text-yellow-400' :
                  approval.approval_status === 'approved' ? 'bg-green-600/20 text-green-400' :
                  approval.approval_status === 'rejected' ? 'bg-red-600/20 text-red-400' :
                  'bg-blue-600/20 text-blue-400'
                }`}>
                  {approval.approval_status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="text-sm">
                  <span className="text-gray-400">Submitted:</span>
                  <span className="text-gray-300 ml-2">
                    {new Date(approval.created_at).toLocaleString()}
                  </span>
                </div>

                {approval.approval_data && (
                  <div className="bg-gray-700 rounded p-3">
                    <div className="text-xs text-gray-400 mb-2">Workflow Output:</div>
                    <pre className="text-xs text-gray-300 overflow-x-auto">
                      {JSON.stringify(approval.approval_data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              {/* Reviews */}
              {approval.reviews.length > 0 && (
                <div className="mb-4 space-y-2">
                  <div className="text-sm font-medium text-gray-400 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Reviews ({approval.reviews.length})
                  </div>
                  {approval.reviews.map((review) => (
                    <div key={review.id} className="bg-gray-700 rounded p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-400">{review.reviewer_email}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(review.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{review.review_content}</p>
                      {review.review_type !== 'comment' && (
                        <span className={`inline-block mt-2 px-2 py-1 text-xs rounded ${
                          review.review_type === 'approve' ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
                        }`}>
                          {review.review_type}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              {approval.approval_status === 'pending' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedApproval(approval)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                  >
                    <Eye className="w-4 h-4" />
                    Review
                  </button>
                  <button
                    onClick={() => handleApprove(approval.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredApprovals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">No approvals found</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedApproval && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold text-white">Review: {selectedApproval.workflow_name}</h2>
              <button
                onClick={() => {
                  setSelectedApproval(null)
                  setReviewText('')
                }}
                className="text-gray-400 hover:text-white transition"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Workflow Data */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Workflow Output
                </label>
                <div className="bg-gray-700 rounded-lg p-4">
                  <pre className="text-sm text-gray-300 overflow-x-auto">
                    {JSON.stringify(selectedApproval.approval_data, null, 2)}
                  </pre>
                </div>
              </div>

              {/* Review Comment */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Add Comment or Rejection Reason
                </label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                  placeholder="Enter your feedback..."
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-purple-500 outline-none"
                />
              </div>

              {/* Previous Reviews */}
              {selectedApproval.reviews.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-3">Previous Reviews</h3>
                  <div className="space-y-2">
                    {selectedApproval.reviews.map((review) => (
                      <div key={review.id} className="bg-gray-700 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-400">{review.reviewer_email}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(review.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300">{review.review_content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-700">
              <button
                onClick={() => handleAddComment(selectedApproval.id)}
                disabled={!reviewText || submittingReview}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition disabled:opacity-50"
              >
                Add Comment
              </button>
              <button
                onClick={() => handleReject(selectedApproval.id)}
                disabled={!reviewText}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => handleApprove(selectedApproval.id)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
