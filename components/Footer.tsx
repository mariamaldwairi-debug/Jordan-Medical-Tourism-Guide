import React from 'react';
import { useLocalization } from '../hooks/useLocalization';

const Footer: React.FC = () => {
    const { t } = useLocalization();
    return (
        <footer className="py-4 text-center text-sm text-gray-400">
            <div className="container mx-auto">
                <p>{t('footerText')}</p>
            </div>
        </footer>
    );
};

export default Footer;
//<footer className="bg-teal-900 text-teal-100 py-6"> هاد بدي لون زي التركوازي الغامق 
// مسحنا محتواه لانه خرب الشكل 