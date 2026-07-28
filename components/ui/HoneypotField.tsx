export function HoneypotField() {
    return (
        <div className="absolute opacity-0 -z-10" aria-hidden="true" tabIndex={-1}>
            <label htmlFor="website">Website</label>
            <input
                type="text"
                id="website"
                name="website"
                autoComplete="off"
                tabIndex={-1}
            />
        </div>
    );
}
