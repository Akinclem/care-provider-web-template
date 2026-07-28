export default function AdminLoading() {
    return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-CareBusiness-200 border-t-CareBusiness-600 rounded-full animate-spin" />
                <p className="text-navy-500 text-sm">Loading admin panel...</p>
            </div>
        </div>
    );
}
