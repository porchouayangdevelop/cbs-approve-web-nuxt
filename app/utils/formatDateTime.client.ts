
export const FormatDateTime = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(parseInt(dateString)).toLocaleDateString();
}


export const { format: formatNumber } = Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
});

export default function randomItem(arr: Array<any>) {
    return arr[Math.floor(Math.random() * arr.length)];
}