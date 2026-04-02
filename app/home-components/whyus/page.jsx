import './whyus.css';

export default function WhyUs() {
    return (
        <div className="book-us-main-wrapper">
            <div className="book-us-inner-wrapper">
                <div className="book-us-header">
                    <h4>Why Book <span className="book-us-header-span">With Us?</span></h4>
                </div>
                <div className="book-us-content">
                    <div className="book-us-card">
                        <div className="book-us-card-icon-wrapper">
                            <div className="CUSTOMERS-icon">
                                <svg viewBox="0 0 512 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M104 224H24c-13.255 0-24 10.745-24 24v240c0 13.255 10.745 24 24 24h80c13.255 0 24-10.745 24-24V248c0-13.255-10.745-24-24-24zM64 472c-13.255 0-24-10.745-24-24s10.745-24 24-24 24 10.745 24 24-10.745 24-24 24zM384 81.452c0 42.416-25.97 66.208-33.277 94.548h101.723c33.397 0 59.397 27.746 59.553 58.098.084 17.938-7.546 37.249-19.439 49.197l-.11.11c9.836 23.337 8.237 56.037-9.308 79.469 8.681 25.895-.069 57.704-16.382 74.757 4.298 17.598 2.244 32.575-6.148 44.632C440.202 511.587 389.616 512 346.839 512l-2.845-.001c-48.287-.017-87.806-17.598-119.56-31.725-15.957-7.099-36.821-15.887-52.651-16.178-6.54-.12-11.783-5.457-11.783-11.998v-213.77c0-3.2 1.282-6.271 3.558-8.521 39.614-39.144 56.648-80.587 89.117-113.111 14.804-14.832 20.188-37.236 25.393-58.902C282.515 39.293 291.817 0 312 0c24 0 72 8 72 81.452z">
                                    </path>
                                </svg>

                            </div>
                        </div>
                        <div className="book-us-card-content">
                            <h6>5,000+ CUSTOMERS</h6>
                            <p>EXCEPTIONAL GUEST</p>
                            <p>REVIEWS</p>
                        </div>
                    </div>

                    <div className="book-us-card">
                        <div className="book-us-card-icon-wrapper">
                            <div className="AWARD-icon">
                                <svg viewBox="0 0 576 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M552 64H448V24c0-13.3-10.7-24-24-24H152c-13.3 0-24 10.7-24 24v40H24C10.7 64 0 74.7 0 88v56c0 35.7 22.5 72.4 61.9 100.7 31.5 22.7 69.8 37.1 110 41.7C203.3 338.5 240 360 240 360v72h-48c-35.3 0-64 20.7-64 56v12c0 6.6 5.4 12 12 12h296c6.6 0 12-5.4 12-12v-12c0-35.3-28.7-56-64-56h-48v-72s36.7-21.5 68.1-73.6c40.3-4.6 78.6-19 110-41.7 39.3-28.3 61.9-65 61.9-100.7V88c0-13.3-10.7-24-24-24zM99.3 192.8C74.9 175.2 64 155.6 64 144v-16h64.2c1 32.6 5.8 61.2 12.8 86.2-15.1-5.2-29.2-12.4-41.7-21.4zM512 144c0 16.1-17.7 36.1-35.3 48.8-12.5 9-26.7 16.2-41.8 21.4 7-25 11.8-53.6 12.8-86.2H512v16z">
                                    </path>
                                </svg>
                            </div>
                        </div>
                        <div className="book-us-card-content">
                            <h6>AWARD WINNING</h6>
                            <p>HIGHLY ACCLAIMED</p>
                            <p> GUIDES</p>
                        </div>
                    </div>

                    <div className="book-us-card">
                        <div className="book-us-card-icon-wrapper">
                            <div className="PAYMENT-icon">
                                <svg viewBox="0 0 448 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M400 224h-24v-72C376 68.2 307.8 0 224 0S72 68.2 72 152v72H48c-26.5 0-48 21.5-48 48v192c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48V272c0-26.5-21.5-48-48-48zm-104 0H152v-72c0-39.7 32.3-72 72-72s72 32.3 72 72v72z">
                                    </path>
                                </svg>
                            </div>
                        </div>
                        <div className="book-us-card-content">
                            <h6>SECURE PAYMENT</h6>
                            <p>BECAUSE WE CARE, WE’RE</p>
                            <p>SECURITY AWARE</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}