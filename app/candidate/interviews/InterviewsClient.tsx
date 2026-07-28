"use client";

import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Calendar, Clock, Loader2, ArrowLeft, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { csrfFetch } from "@/lib/client-csrf";

interface Slot {
    id: string;
    startAt: string;
    endAt: string;
    duration: number;
    timezone: string;
}

interface InterviewsClientProps {
    application: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: string;
        status: string;
        interviewDate: string | null;
    };
}

export default function InterviewsClient({ application }: InterviewsClientProps) {
    const [slots, setSlots] = useState<Slot[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(true);
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
    const [bookingStatus, setBookingStatus] = useState<"IDLE" | "SUCCESS" | "FAILED">(
        application.status === "INTERVIEW_BOOKED" ? "SUCCESS" : "IDLE"
    );
    const [bookedTime, setBookedTime] = useState<string | null>(
        application.interviewDate ? new Date(application.interviewDate).toLocaleString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }) : null
    );
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchSlots = async () => {
        setLoadingSlots(true);
        setError(null);
        try {
            const res = await fetch("/api/candidate/interviews");
            if (!res.ok) throw new Error("Failed to fetch available slots");
            const data = await res.json();
            setSlots(data);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to load slots.");
        } finally {
            setLoadingSlots(false);
        }
    };

    useEffect(() => {
        fetchSlots();
    }, []);

    const handleBookSlot = async () => {
        if (!selectedSlotId) return;
        setSubmitting(true);
        setError(null);
        try {
            const res = await csrfFetch("/api/candidate/interviews", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    applicationId: application.id,
                    slotId: selectedSlotId,
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to book slot");
            }

            const data = await res.json();
            const bookedSlot = slots.find(s => s.id === selectedSlotId);
            if (bookedSlot) {
                const formatted = new Date(bookedSlot.startAt).toLocaleString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                });
                setBookedTime(formatted);
            }
            setBookingStatus("SUCCESS");
        } catch (err: any) {
            console.error(err);
            setError(err.message || "An error occurred while booking.");
        } finally {
            setSubmitting(false);
        }
    };

    const [currentMonth, setCurrentMonth] = useState<Date>(() => {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth(), 1);
    });
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const handlePrevMonth = () => {
        const today = new Date();
        if (currentMonth.getFullYear() === today.getFullYear() && currentMonth.getMonth() === today.getMonth()) {
            return;
        }
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const formatTime = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    let firstDayIndex = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
    firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Mon-Sun index (0-6)

    const slotsForDate = slots.filter((slot) => {
        if (!selectedDate) return false;
        const slotDate = new Date(slot.startAt);
        return (
            slotDate.getFullYear() === selectedDate.getFullYear() &&
            slotDate.getMonth() === selectedDate.getMonth() &&
            slotDate.getDate() === selectedDate.getDate()
        );
    });

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
                
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Schedule Your Interview</h1>
                    <p className="text-gray-500">Hi {application.firstName}, please select a convenient date and time for your interview for the <strong>{application.role}</strong> position.</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 flex items-start gap-3">
                        <XCircle className="w-5 h-5 mt-0.5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                {bookingStatus === "SUCCESS" ? (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        className="bg-white rounded-2xl shadow-sm p-8 border border-green-100 text-center space-y-6"
                    >
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle className="w-10 h-10" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-gray-900">Interview Scheduled!</h2>
                            <p className="text-gray-600">
                                Your interview has been successfully booked for:
                            </p>
                            <p className="text-lg font-bold text-blue-600 bg-blue-50 py-2.5 px-4 rounded-xl inline-block">
                                {bookedTime}
                            </p>
                        </div>
                        <p className="text-sm text-gray-500">
                            A confirmation email has been sent to <strong>{application.email}</strong> with an attached calendar (ICS) invitation.
                        </p>

                        <div className="pt-4 border-t border-gray-100">
                            <p className="text-xs text-gray-400 mb-4">Need to select a different time?</p>
                            <button
                                onClick={() => {
                                    setBookingStatus("IDLE");
                                    setSelectedSlotId(null);
                                    fetchSlots();
                                }}
                                className="inline-flex items-center gap-2 text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                            >
                                <RefreshCw className="w-4 h-4" /> Change Appointment Time
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden p-6 sm:p-8 space-y-6">
                        
                        {bookedTime && (
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                                <Calendar className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold text-blue-800">Current Scheduled Interview</p>
                                    <p className="text-sm text-blue-700">{bookedTime}</p>
                                    <p className="text-xs text-blue-500 mt-1">Selecting a new slot below will automatically cancel this booking.</p>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col md:flex-row gap-8">
                            {/* Calendar Grid - Left side */}
                            <div className="flex-1 space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-gray-900">Select a Date</h3>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={handlePrevMonth}
                                            className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 disabled:opacity-30"
                                            disabled={currentMonth.getFullYear() === new Date().getFullYear() && currentMonth.getMonth() === new Date().getMonth()}
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <span className="text-sm font-semibold text-gray-700 min-w-[100px] text-center">
                                            {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleNextMonth}
                                            className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-400 mb-2">
                                    <span>Mon</span>
                                    <span>Tue</span>
                                    <span>Wed</span>
                                    <span>Thu</span>
                                    <span>Fri</span>
                                    <span>Sat</span>
                                    <span>Sun</span>
                                </div>

                                <div className="grid grid-cols-7 gap-1">
                                    {Array(firstDayIndex).fill(null).map((_, idx) => (
                                        <div key={`empty-${idx}`} className="aspect-square" />
                                    ))}
                                    {Array.from({ length: daysInMonth }, (_, idx) => {
                                        const day = idx + 1;
                                        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
                                        const today = new Date();
                                        today.setHours(0,0,0,0);
                                        const diffTime = date.getTime() - today.getTime();
                                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                        
                                        const isWithinRange = diffDays >= 1 && diffDays <= 45;
                                        const dayOfWeek = date.getDay(); // 2=Tue, 4=Thu, 5=Fri
                                        const isAllowedDay = dayOfWeek === 2 || dayOfWeek === 4 || dayOfWeek === 5;
                                        const isSelectable = isWithinRange && isAllowedDay;

                                        const isSelected = selectedDate && 
                                            selectedDate.getDate() === day && 
                                            selectedDate.getMonth() === currentMonth.getMonth() && 
                                            selectedDate.getFullYear() === currentMonth.getFullYear();

                                        const isToday = today.getDate() === day &&
                                            today.getMonth() === currentMonth.getMonth() &&
                                            today.getFullYear() === currentMonth.getFullYear();

                                        return (
                                            <button
                                                key={`day-${day}`}
                                                type="button"
                                                disabled={!isSelectable}
                                                onClick={() => {
                                                    setSelectedDate(date);
                                                    setSelectedSlotId(null);
                                                }}
                                                className={`aspect-square flex items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                                                    isSelected
                                                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                                        : isSelectable
                                                            ? "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                                                            : "bg-gray-50 text-gray-300 cursor-not-allowed"
                                                } ${isToday && !isSelected ? "border-2 border-orange-500" : ""}`}
                                            >
                                                {day}
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="text-[10px] text-gray-400 mt-2">
                                    * Interviews can only be booked for Tuesdays, Thursdays, and Fridays within a 45-day window.
                                </div>
                            </div>

                            {/* Time Slots - Right side */}
                            <div className="w-full md:w-[260px] flex flex-col justify-between border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-semibold text-gray-900">
                                            {selectedDate 
                                                ? `Available Times (${selectedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })})`
                                                : "Select a Date first"
                                            }
                                        </h4>
                                        <button 
                                            onClick={fetchSlots} 
                                            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                                            disabled={loadingSlots}
                                        >
                                            <RefreshCw className={`w-3.5 h-3.5 ${loadingSlots ? 'animate-spin' : ''}`} />
                                        </button>
                                    </div>

                                    {loadingSlots ? (
                                        <div className="flex flex-col items-center justify-center py-8 text-gray-400 space-y-2">
                                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                                            <span className="text-xs">Loading times...</span>
                                        </div>
                                    ) : !selectedDate ? (
                                        <div className="text-center py-8 text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl bg-gray-50">
                                            Please choose a highlighted date from the calendar.
                                        </div>
                                    ) : slotsForDate.length === 0 ? (
                                        <div className="text-center py-8 text-xs text-red-500 border border-dashed border-red-100 rounded-xl bg-red-50/50">
                                            No slots available on this day.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
                                            {slotsForDate.map((slot) => {
                                                const isSelected = selectedSlotId === slot.id;
                                                return (
                                                    <button
                                                        key={slot.id}
                                                        type="button"
                                                        onClick={() => setSelectedSlotId(slot.id)}
                                                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all focus:ring-2 focus:ring-blue-500 ${
                                                            isSelected
                                                                ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold ring-2 ring-blue-500/20"
                                                                : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50/80"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                                                            {formatTime(slot.startAt)}
                                                        </div>
                                                        <div className={`text-[9px] mt-0.5 font-normal ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}>
                                                            {slot.duration} min slot
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-6 mt-6 border-t border-gray-100">
                                    <button
                                        type="button"
                                        disabled={submitting || !selectedSlotId}
                                        onClick={handleBookSlot}
                                        className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Confirm Booking
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
