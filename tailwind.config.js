/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // "Calm" Palette
                'warm-white': '#FAFAF9', // Stone 50
                'warm-gray': '#F5F5F4',  // Stone 100
                'surface': '#FFFFFF',

                'muted': '#78716C',      // Stone 500
                'muted-foreground': '#A8A29E', // Stone 400

                // Accents
                'sage': '#A3B18A',       // Calm Green
                'sage-light': '#DAD7CD',
                'sand': '#D6CCC2',
                'lavender': '#E2E8F0',   // Slate 200 (cool balance)

                'text-main': '#44403C',  // Stone 700 (Softer than black)
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                'xl': '1rem',
                '2xl': '1.5rem',
            }
        },
    },
    plugins: [],
}
