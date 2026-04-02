import './policy.css';


export default function policy() {
    return (
        <div className='policy_container'>
            <div className="confirmation-policy">
                <span className='policy-title'>CONFIRMATION POLICY</span>
                <ul className='policy_details'>
                    <li>Within a day of a successful booking, the client gets a voucher of the confirmation through email.

                    </li>
                    <li>If the preferred slots are not available, an alternative schedule will be arranged according to the preference of the customer, and a new voucher of confirmation will be sent through email.

                    </li>
                    <li>Alternatively, before confirmation, the customer can decide to cancel their booking, and a complete refund will be issued.

                    </li>

                </ul>

            </div>
            <div className="cancellation-policy">
                <span className='policy-title'>CANCELLATION POLICY</span>
                <ul className='policy_details'>
                    <li>Cancellations made in between 45 days of the start date of the trip will be assessed a cancellation fee of 25% of the total tour cost.

                    </li>
                    <li>Cancellations made between 15-30 days of the trip’s start date will be charged 50% of the total tour cost as cancellation fees.

                    </li>
                    <li>If you cancel within 0-15 days of the trip’s start date, you will be charged 100% of the entire tour cost as cancellation fees.

                    </li>
                    <li>In the event of bad weather or government restrictions, any trips or events may be cancelled. In such a case, the operators will do all possible to give a viable alternative. However, a cash refund is not available on this item.

                    </li>

                </ul>

            </div>
            <div className="refund-policy">
                <span className='policy-title'>REFUND POLICY</span>
                <div className='refund_details'>
                    If you select a refund after canceling your trek, the refund amount will be deposited into the payment account that you had used while making payment to us. It will take ten to twelve working days.

                </div>

            </div>
        </div>
    );
}