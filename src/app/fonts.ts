import { Archivo, Inter } from 'next/font/google';

export const display = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
export const sans = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
