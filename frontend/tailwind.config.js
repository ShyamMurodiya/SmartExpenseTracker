/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: '#09090b',
                panel: '#18181b',
                accent: {
                    cyan: '#00f2fe',
                    purple: '#4facfe'
                }
            }
        },
    },
    plugins: [],
}
