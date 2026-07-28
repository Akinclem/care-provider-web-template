"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ReferencePortalPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [refRequest, setRefRequest] = useState<any>(null);

    useEffect(() => {
        fetch(`/api/reference/${token}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) setError(data.error);
                else setRefRequest(data);
                setLoading(false);
            })
            .catch(() => {
                setError("Failed to load reference request.");
                setLoading(false);
            });
    }, [token]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError("");

        const formData = new FormData(e.currentTarget);
        const data: Record<string, any> = {};
        
        formData.forEach((value, key) => {
            if (value !== "") {
                if (key === "safeguardingConcerns" || key === "disciplinaryActions") {
                    data[key] = value === "yes";
                } else {
                    data[key] = value;
                }
            }
        });

        // Ensure token is passed
        data.token = token;

        try {
            const res = await fetch(`/api/reference/${token}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const result = await res.json();

            if (!res.ok) {
                setError(result.error || "Failed to submit reference.");
            } else {
                setSuccess(true);
            }
        } catch (err) {
            setError("A network error occurred. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                    <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
                    <p className="text-gray-700">{error}</p>
                </div>
            </div>
        );
    }

    if (success || refRequest?.status === "COMPLETED") {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Reference Submitted</h2>
                    <p className="text-gray-700">Thank you for providing a reference. Your responses have been securely saved.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white shadow sm:rounded-lg">
                    <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Reference Request Form</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            You have been asked to provide a reference for <strong>{refRequest.applicantName}</strong>, 
                            who has applied for the role of <strong>{refRequest.applicantRole}</strong>.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="px-4 py-5 sm:p-6 space-y-6">
                        {/* Employment Details */}
                        <div>
                            <h4 className="text-md font-medium text-gray-900 mb-4">Employment Details</h4>
                            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Job Title</label>
                                    <input type="text" name="jobTitle" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Reason for Leaving</label>
                                    <input type="text" name="reasonForLeaving" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Start Date</label>
                                    <input type="date" name="employmentStartDate" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">End Date</label>
                                    <input type="date" name="employmentEndDate" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700">Brief Description of Duties</label>
                                    <textarea name="dutiesDescription" rows={3} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
                                </div>
                            </div>
                        </div>

                        {/* Ratings */}
                        <div className="border-t border-gray-200 pt-6">
                            <h4 className="text-md font-medium text-gray-900 mb-4">Ratings</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {['attendanceRating', 'punctualityRating', 'competenceRating', 'conductRating', 'teamworkRating', 'reliabilityRating'].map(rating => (
                                    <div key={rating}>
                                        <label className="block text-sm font-medium text-gray-700 capitalize">
                                            {rating.replace('Rating', '').replace(/([A-Z])/g, ' $1').trim()}
                                        </label>
                                        <select name={rating} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                            <option value="">Select rating...</option>
                                            <option value="excellent">Excellent</option>
                                            <option value="good">Good</option>
                                            <option value="fair">Fair</option>
                                            <option value="poor">Poor</option>
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Safeguarding & Conduct */}
                        <div className="border-t border-gray-200 pt-6">
                            <h4 className="text-md font-medium text-gray-900 mb-4">Safeguarding & Conduct</h4>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Are you aware of any safeguarding concerns regarding this person?</label>
                                    <select name="safeguardingConcerns" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option value="">Please select...</option>
                                        <option value="no">No</option>
                                        <option value="yes">Yes</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">If yes, please provide details:</label>
                                    <textarea name="safeguardingDetails" rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Were there any disciplinary actions pending or taken against this person?</label>
                                    <select name="disciplinaryActions" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option value="">Please select...</option>
                                        <option value="no">No</option>
                                        <option value="yes">Yes</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">If yes, please provide details:</label>
                                    <textarea name="disciplinaryDetails" rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
                                </div>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="border-t border-gray-200 pt-6">
                            <h4 className="text-md font-medium text-gray-900 mb-4">Summary</h4>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Would you re-employ this person?</label>
                                    <select name="wouldReemploy" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option value="">Please select...</option>
                                        <option value="yes">Yes</option>
                                        <option value="no">No</option>
                                        <option value="unsure">Unsure</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">To the best of your knowledge, are they suitable to work with vulnerable adults/children?</label>
                                    <select name="suitableForVulnerableAdults" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option value="">Please select...</option>
                                        <option value="yes">Yes</option>
                                        <option value="no">No</option>
                                        <option value="unable_to_confirm">Unable to confirm</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Overall Recommendation</label>
                                    <select name="overallRecommendation" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option value="">Please select...</option>
                                        <option value="strongly_recommend">Strongly Recommend</option>
                                        <option value="recommend">Recommend</option>
                                        <option value="not_recommend">Would Not Recommend</option>
                                        <option value="unable_to_comment">Unable to Comment</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Any additional comments?</label>
                                    <textarea name="additionalComments" rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Referee Electronic Signature (Type Name)</label>
                                    <input type="text" name="refereeSignature" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="e.g. Jane Doe" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-5 border-t border-gray-200">
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                                >
                                    {submitting ? "Submitting..." : "Submit Reference"}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
