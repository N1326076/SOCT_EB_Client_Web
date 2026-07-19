// Native <input type="date"/"time"> give yyyy-mm-dd and HH:mm. 
// The server expects dd-MMM-yyyy and HH.mm, so these convert both date inputs.
const DateUtils = {
    MONTH_NAMES: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],

    toServerDate(isoDate) {
        if (!isoDate) return "";
        const [year, month, day] = isoDate.split("-");
        const monthName = this.MONTH_NAMES[parseInt(month, 10) - 1];
        return `${day}-${monthName}-${year}`;
    },

    fromServerDate(serverDate) {
        if (!serverDate) return "";
        const [day, monthName, year] = serverDate.split("-");
        const monthIndex = this.MONTH_NAMES.indexOf(monthName);
        if (monthIndex === -1) return "";
        const month = String(monthIndex + 1).padStart(2, "0");
        return `${year}-${month}-${day.padStart(2, "0")}`;
    },

    toServerTime(isoTime) {
        if (!isoTime) return "";
        return isoTime.replace(":", ".");
    },

    fromServerTime(serverTime) {
        if (!serverTime) return "";
        return serverTime.replace(".", ":");
    },
};