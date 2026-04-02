'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import './faq.css';

export default function Faq({ data }) {
    const [activeQuestions, setActiveQuestions] = useState({});
    const faqs = data?.faqs || [];

    const handleClick = (index) => {
        setActiveQuestions((prev) => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

  if (!faqs || faqs.length === 0) return null;

return (
    <div className='faq-container'>
        <div className='faq-title'>FAQ's</div>

        {faqs.map((item, index) => (
            <div key={index}>
                <div
                    className={`question-container ${activeQuestions[index] ? 'active' : ''}`}
                    onClick={() => handleClick(index)}
                >
                    <span className={`question ${activeQuestions[index] ? 'active' : ''}`}>
                        {item.question}
                    </span>

                    {activeQuestions[index]
                        ? <FontAwesomeIcon icon={faChevronUp} />
                        : <FontAwesomeIcon icon={faChevronDown} />}
                </div>

                <div className={`answer ${activeQuestions[index] ? 'active' : ''}`}>
                    <div dangerouslySetInnerHTML={{ __html: item.answer }} />
                </div>
            </div>
        ))}
    </div>
);

}
