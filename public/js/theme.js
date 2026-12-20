tailwind.config = {
    theme: {
        extend: {
            colors: {
                surface: {
                    50: '#FDFDFC',
                    100: '#F4F1EB',
                    200: '#E8E3DA',
                    300: '#D5CEC0',
                },
                ink: {
                    900: '#2C2B29',
                    600: '#63615C',
                    400: '#9E9A93',
                },
                clay: {
                    100: '#F6EAE6',
                    500: '#D08870',
                    600: '#BA725B',
                },
                slate: {
                    50: '#F0F3F5',
                    100: '#E1E7EA',
                    200: '#C4D1D6',
                    500: '#758D99', 
                    600: '#5C7480',
                },
                moss: {
                    50: '#F0F3EF',
                    100: '#E1E6DD',
                    200: '#C2CCC0',
                    500: '#84967A',
                    600: '#6F8065',
                },
                mustard: {
                    500: '#D4A35B',
                }
            },
            fontFamily: {
                sans: ['"Noto Sans TC"', '"Inter"', 'sans-serif'],
                number: ['"Inter"', 'sans-serif'],
            },
            borderRadius: {
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
            boxShadow: {
                'soft': '0 4px 20px -2px rgba(44, 43, 41, 0.05)',
                'float': '0 10px 30px -5px rgba(44, 43, 41, 0.08)',
            }
        }
    }
}
