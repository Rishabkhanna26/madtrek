'use client';
import { useState, useEffect } from 'react';
import './popup.css';
import 'react-phone-input-2/lib/style.css';
import PhoneInput from 'react-phone-input-2';

export default function ModalPopup() {
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [form, setForm] = useState({
        name: '',
        full_phone: '',      // local number only (10 digit)
        country_code: '91',
        display_phone: '',   // full value for PhoneInput
    });


    // Cookie helpers
    const getCookie = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    };

    const setCookie = (name, value, days) => {
        const expires = new Date();
        expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
    };

    useEffect(() => {
        const popupClosed = getCookie('mt_popup_closed');
        const formShown = getCookie('mt_form_shown'); 

        // If the form was already shown earlier -> DO NOT SHOW POPUP
        if (formShown) {
            setVisible(false);
            return;
        }

        const timer = setTimeout(() => setVisible(true), popupClosed ? 20000 : 10000);

        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setVisible(false);
        setCookie('mt_popup_closed', 'true', 1);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // Correct handler for PhoneInput
    const handlePhoneChange = (value, data) => {
        const onlyDigits = value.replace(/\D/g, '');
        const cc = data.dialCode || '91';

        const local = onlyDigits.startsWith(cc)
            ? onlyDigits.slice(cc.length)
            : onlyDigits;

        setForm(prev => ({
            ...prev,
            display_phone: value,   // keep original for PhoneInput
            country_code: cc,
            full_phone: local,      // store clean 10-digit number
        }));
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const pathParts = window.location.pathname.split('/').filter(Boolean);
        const pageSlug = pathParts.length ? pathParts[pathParts.length - 1] : 'homepage';

        const payload = {
            name: form.name,
            country_code: form.country_code,
            phone: form.full_phone,
            type: 'page',
            slug: pageSlug,
        };

        try {
            const res = await fetch('/api/save-popup-modal', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setSuccess(true);
                setCookie('mt_form_shown', 'true', 2);
                setTimeout(() => {
                    setSuccess(false);
                    handleClose();
                }, 1500);
            } else {
                alert('Error saving data, try again.');
            }
        } catch (err) {
            console.error(err);
            alert('Something went wrong.');
        } finally {
            setSubmitting(false);
        }
    };

    if (!visible) return null;

    return (
        <div className="personal-data-form-main-wrapper">
            <div
                id="personal-data-form-popup-overlay"
                style={{ display: visible ? 'block' : 'none' }}
                onClick={handleClose}
            ></div>

            <div
                id="personal-data-form-inner-wrapper"
                className="personal-data-form-inner-wrapper"
                style={{ display: visible ? 'block' : 'none' }}
            >
                <span onClick={handleClose} className="modal-close">
                    <span className="rotate">×</span>
                </span>
                {/* <div className="close-popup" >
                    <span>x</span>
                </div> */}

                <div className="personal-data-form-content">
                    <form
                        className="personal-data-form"
                        id="personal-data-form"
                        method="POST"
                        onSubmit={handleSubmit}
                    >
                        <div className="heading-section">
                            <h2>
                                Ready to <b style={{ 'color': '#e82b44' }}>Conquer</b> the <b style={{ 'color': '#e82b44' }}>Mountains</b>? Let's <b style={{ 'color': '#e82b44' }}>Talk!</b>
                            </h2>
                        </div>

                        <div>
                            <label>Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                placeholder="Name"
                            />
                        </div>

                        <div>
                            <label>Phone</label>
                            <div>
                                <PhoneInput
                                    country={'in'}
                                    value={form.display_phone}
                                    onChange={handlePhoneChange}
                                    inputProps={{
                                        name: 'full_phone',
                                        required: true,
                                        autoFocus: false,
                                    }}
                                    countryCodeEditable={false}
                                    containerClass="phone-input"
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                id="personal-data-form-submit-btn"
                                disabled={submitting}
                            >
                                {submitting ? 'Submitting...' : 'Unlock Exclusive Offers'}
                            </button>
                        </div>

                        <p>* Terms and conditions apply</p>
                    </form>

                    {success && (
                        <div id="thank-you-msg">
                            <p>Thank you for your enquiry! Our team will get back to you shortly.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
