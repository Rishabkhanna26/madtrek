"use client";

import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhoneAlt, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import ModalPopup from '../popup/page';

export default function ContactUs() {

    const [form, setForm] = useState({
        name: "",
        email: "",
        trek: "",
        type: "",
        phone: "",
        date: "",
        message: ""
    });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const res = await fetch("/api/send-contact-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form)
        });

        const data = await res.json();
        alert(data.success ? "Message sent!" : "Failed to send");
    };

    return (
        <>
            <ModalPopup />

            <div className="contact-container">

                {/* ---------------- CONTACT HEADER ---------------- */}
                <div className="contact-header-wrapper">
                    <h2 className="contact-title">CONTACT<span className="highlight"> DETAILS</span></h2>
                    <p>MadTrek Adventures is an Indian subcontinent adventure tour outfitter. Located in the midst of remote locations of the great Himalayas through hiking and trekking.</p>
                </div>

                {/* ---------------- CONTACT INFO CARDS ---------------- */}
                <div className="contact-info-icons">
                    
                    {/* PHONE */}
                    <div className="contact-info-container">
                        <div>
                            <FontAwesomeIcon icon={faPhoneAlt} className="contact-page-icon" flip="horizontal" />
                        </div>
                        <div className="contact-info-title">PHONE</div>
                        <hr />
                        <p className="contact-info-detail">
                            Ways for us to get in touch and answer your questions. Old fashioned phone calls work too.
                        </p>
                        <span className="contact-info-details">
                            <br />
                            Nikhil | +91-7009006585 <br />
                            Navin | +91-8837779060 <br />
                            Kailash | +91-9501919864 <br />
                            Abhinav | +91-9736066711
                        </span>
                    </div>

                    {/* EMAIL */}
                    <div className="contact-info-container">
                        <div>
                            <FontAwesomeIcon icon={faEnvelope} className="contact-page-icon" />
                        </div>
                        <div className="contact-info-title">EMAIL</div>
                        <hr />
                        <p className="contact-info-detail">
                            We’re always here to help you. Let us help you make the most of your MadTrek experience.
                        </p>
                        <div className="contact-info-details">info@madtrek.com</div>
                    </div>

                    {/* LOCATION */}
                    <div className="contact-info-container">
                        <div>
                            <FontAwesomeIcon icon={faMapMarkerAlt} className="contact-page-icon" />
                        </div>
                        <div className="contact-info-title">LOCATION</div>
                        <hr />
                        <p className="contact-info-detail">
                            MadTrek Adventures, Daya Cottage, Near Electricity Board.  
                            Dharamshala, Distt – Kangra, Himachal Pradesh (176052)
                        </p>
                        <div>
                            <a href="https://g.page/MadTrekz?share">View On Google Map</a>
                        </div>
                    </div>

                </div>

                {/* ---------------- CONTACT FORM ---------------- */}
                <div className='contact-us-form-wrapper'>
                    <div className='contact-us-form-header'>
                        <h2 className="contact-form-title">
                            Leave Us <span className="highlight">Your Info</span>
                        </h2>
                        <p>and we will get back to you.</p>
                    </div>

                    <div className='contact-us-form-main-wrapper'>
                        <div className="form-container">
                            <form className="contact-form" onSubmit={handleSubmit}>

                                <div className="form-row">
                                    <input type="text" name="name" placeholder="Full Name*" required onChange={handleChange} />
                                    <input type="email" name="email" placeholder="Email*" required onChange={handleChange} />
                                </div>

                                <input type="text" name="trek" placeholder="Trek Name*" required onChange={handleChange} />

                                <select name="type" required onChange={handleChange}>
                                    <option value="">—Please choose an option—</option>
                                    <option value="Partner with us">Partner with us</option>
                                    <option value="Complaint">Complaint</option>
                                    <option value="New booking enquiry">New booking enquiry</option>
                                    <option value="Existing booking support">Existing booking support</option>
                                </select>

                                <input type="tel" name="phone" placeholder="Phone*" required onChange={handleChange} />
                                <input type="date" name="date" required onChange={handleChange} />

                                <textarea name="message" placeholder="Message*" rows="5" required onChange={handleChange}></textarea>

                                <button type="submit">Submit Now</button>

                            </form>
                        </div>
                    </div>

                </div>

            </div>
        </>
    );
}
