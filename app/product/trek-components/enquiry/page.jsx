'use client';
import { useState, useEffect } from 'react';
import './enquiry.css';
import 'react-phone-input-2/lib/style.css';
import PhoneInput from 'react-phone-input-2';

export default function Enquiry() {
    const [today, setToday] = useState('');
    const [form, setForm] = useState({
        name: '',
        phone: '',
        country_code: '91',
        email: '',
        group: '',
        trek_date: '',
        message: '',
        display_phone: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    useEffect(() => {
        const date = new Date();
        const formatted = date.toISOString().split('T')[0];
        setToday(formatted);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };
    // const handlePhoneChange = (value, data) => {
    //     setForm((prev) => ({ ...prev, phone: value.replace(/[^0-9]/g, ''), country_code: data.dialCode }));
    // };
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
            phone: local,      // store clean 10-digit number
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        let pathParts = window.location.pathname.split('/').filter(Boolean);
        let pageSlug = pathParts.length ? pathParts[pathParts.length - 1] : 'homepage';
        const payload = {
            name: form.name,
            country_code: form.country_code,
            phone: form.phone,
            email: form.email,
            no_of_people: form.group,
            trek_date: form.trek_date,
            message: form.message,
            type: 'page',
            type_id: 999,
            bot: null,
            source: 'enquiry',
            slug: pageSlug,
        };
        try {
            const res = await fetch('/api/save-lead', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    setSuccess(false);
                }, 1500);
            }
        } catch (err) {
            // Optionally handle error
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className='enquiry-container'>
            <div className='enquiry-title'>ENQUIRY</div>
            <form className='enquiry-form' onSubmit={handleSubmit}>
                <h2>Ready to <b>Conquer</b> the <b>Mountains</b>? Let's <b>Talk!</b> </h2>

                <label htmlFor="name">Full Name:</label>
                <input type="text"
                 placeholder="Full Name"
                name="name" value={form.name} 
                onChange={handleChange} 
                required />

                <label htmlFor="phone">Phone</label>
                {/* <PhoneInput
                    country={'in'}
                    value={form.phone}
                    onChange={handlePhoneChange}
                    inputProps={{
                        name: 'phone',
                        required: true,
                        autoFocus: false,
                    }}
                /> */}

                <PhoneInput
                    country={'in'}
                    value={form.display_phone}
                    onChange={handlePhoneChange}
                    inputProps={{
                        name: 'phone',
                        required: true,
                        autoFocus: false,
                    }}
                    countryCodeEditable={false}
                    containerClass="phone-input"
                />

                <label htmlFor="email">Email:</label>
                <input type="email" placeholder="Email" name="email" value={form.email} onChange={handleChange} required />

                <div className="enquiry-row">
                    <div className="enquiry-col">
                        <label htmlFor="group">Group Size</label>
                        <input type="number" placeholder="Group Size" name="group" value={form.group} onChange={handleChange} required />
                    </div>
                    <div className="enquiry-col">
                        <label htmlFor="trek-date">Trek Date</label>
                        <input type="date" id="trek-date" min={today} name="trek_date" value={form.trek_date} onChange={handleChange} required />
                    </div>
                </div>

                <label htmlFor="message">Message:</label>
                <textarea id="message" name="message" rows="4" value={form.message} onChange={handleChange} required></textarea>

                <button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</button>
                {success && <div className="success-message">Thank you! We received your enquiry.</div>}
            </form>
        </div>
    );
}