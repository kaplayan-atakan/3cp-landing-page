// Display: Archivo — `standard.css` hem wght hem wdth eksenini taşır.
// Genişlik ekseni bir süs değil, kararın kendisi: krem zemin + yüksek
// kontrastlı serif bugünün en yoğun AI-tasarım kümesi ve zeminimiz krem.
// Geniş kurulmuş grotesk o kümeden çıkışın tek serbest değişkeniydi.
// Üçü de latin-ext taşır (ş ğ ı İ latin alt kümesinde DEĞİL).
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
