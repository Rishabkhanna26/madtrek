'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import styles from './questions.module.css';

// Static questions and answers
const questionsData = [
  {
    id: 1,
    question: 'What should I pack for a trek?',
    answer: 'Essential items include comfortable hiking boots, weather-appropriate clothing, water bottle, snacks, basic first aid kit, and any personal medications. A detailed packing list will be provided before your trek.'
  },
  {
    id: 2,
    question: 'How difficult are your treks?',
    answer: 'We offer treks of varying difficulties from beginner to advanced. Each trek listing includes a difficulty rating and detailed description of what to expect.'
  },
  {
    id: 3,
    question: 'What about accommodation during treks?',
    answer: 'Accommodation varies by trek - some include camping, others have guesthouse stays. Check the specific trek details for accommodation information.'
  },
  {
    id: 4,
    question: 'Are meals included?',
    answer: 'Yes, most treks include meals. The specific meal plan will be detailed in the trek itinerary.'
  }
];

export default function Questions() {
  const [activeId, setActiveId] = useState(null);

  const toggleQuestion = (id) => {
    setActiveId(activeId === id ? null : id);
  };

  return (
    <div className={styles.questions}>
      <h2>Frequently Asked Questions</h2>
      <div className={styles.questionsGrid}>
        {questionsData.map(({ id, question, answer }) => (
          <div key={id} className={styles.questionCard}>
            <button
              className={`${styles.questionBtn} ${activeId === id ? styles.active : ''}`}
              onClick={() => toggleQuestion(id)}
            >
              <span>{question}</span>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`${styles.icon} ${activeId === id ? styles.rotated : ''}`}
              />
            </button>
            <div className={`${styles.answer} ${activeId === id ? styles.show : ''}`}>
              {answer}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}