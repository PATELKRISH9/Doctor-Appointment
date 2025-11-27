import React, { useState } from "react";
import "../styles/bookappointment.css";
import axios from "axios";
import toast from "react-hot-toast";
import { IoMdClose } from "react-icons/io";

const BookAppointment = ({ setModalOpen, ele }) => {
  const [formDetails, setFormDetails] = useState({
    date: "",
    time: "",
    age: "",
    bloodGroup: "",
    gender: "",
    number: "",
    familyDiseases: "",
    report: "",
  });
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [showPaymentStep, setShowPaymentStep] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });

  const inputChange = (e) => {
    const { name, value } = e.target;
    return setFormDetails({
      ...formDetails,
      [name]: value,
    });
  };

  const cardInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;
    
    // Format card number with spaces
    if (name === "cardNumber") {
      formattedValue = value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim();
      if (formattedValue.length > 19) return; // Max 16 digits + 3 spaces
    }
    
    // Format expiry date
    if (name === "expiryDate") {
      formattedValue = value.replace(/\D/g, "").replace(/(\d{2})(\d)/, "$1/$2");
      if (formattedValue.length > 5) return;
    }
    
    // Format CVV
    if (name === "cvv") {
      formattedValue = value.replace(/\D/g, "");
      if (formattedValue.length > 4) return;
    }
    
    setCardDetails({
      ...cardDetails,
      [name]: formattedValue,
    });
  };

  // Card validation functions
  const validateCardNumber = (cardNumber) => {
    const cleanNumber = cardNumber.replace(/\s/g, "");
    
    // Check for common card lengths
    if (cleanNumber.length !== 13 && cleanNumber.length !== 15 && cleanNumber.length !== 16) {
      return false;
    }
    
    // Luhn algorithm for card validation
    let sum = 0;
    let isEven = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber.charAt(i));
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  };

  const validateExpiryDate = (expiryDate) => {
    const [month, year] = expiryDate.split("/");
    if (!month || !year) return false;
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    const expMonth = parseInt(month);
    const expYear = parseInt(year);
    
    if (expMonth < 1 || expMonth > 12) return false;
    if (expYear < currentYear) return false;
    if (expYear === currentYear && expMonth < currentMonth) return false;
    
    return true;
  };

  const validateCVV = (cvv) => {
    return cvv.length >= 3 && cvv.length <= 4 && /^\d+$/.test(cvv);
  };

  const validateCardholderName = (name) => {
    return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim());
  };

  const validateCardDetails = () => {
    const errors = [];
    
    if (!validateCardNumber(cardDetails.cardNumber)) {
      errors.push("Invalid card number");
    }
    
    if (!validateExpiryDate(cardDetails.expiryDate)) {
      errors.push("Invalid expiry date");
    }
    
    if (!validateCVV(cardDetails.cvv)) {
      errors.push("Invalid CVV");
    }
    
    if (!validateCardholderName(cardDetails.cardholderName)) {
      errors.push("Invalid cardholder name");
    }
    
    return errors;
  };

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method);
    setShowPaymentStep(true);
  };

  const processPayment = async () => {
    if (!paymentMethod) {
      return toast.error("Please select a payment method");
    }
    if (paymentMethod === "Card Payment") {
      // Validate card details using real validation
      const validationErrors = validateCardDetails();
      if (validationErrors.length > 0) {
        return toast.error(validationErrors.join(", "));
      }
      
      // Simulate card payment processing
      toast.loading("Processing card payment...");
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      toast.dismiss();
      toast.success("Payment processed successfully!");
    } else {
      // Cash on checkup - no immediate processing needed
      toast.success("Payment will be collected at checkup");
    }
    
    // Proceed to book appointment
    await bookAppointment();
  };

  const bookAppointment = async () => {
    try {
      await toast.promise(
        axios.post(
          "/appointment/bookappointment",
          {
            doctorId: ele?.userId?._id,
            date: formDetails.date,
            time: formDetails.time,
            age: formDetails.age,
            bloodGroup: formDetails.bloodGroup,
            gender: formDetails.gender,
            number: formDetails.number,
            familyDiseases: formDetails.familyDiseases,
            report: formDetails.report,
            doctorname: `${ele?.userId?.firstname} ${ele?.userId?.lastname}`,
            paymentMethod: paymentMethod,
            paymentAmount: 500, // Default consultation fee
            paymentStatus: paymentMethod === "Cash on Checkup" ? "Pending" : "Completed",
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        ),
        {
          success: "Appointment booked successfully",
          error: "Unable to book appointment",
          loading: "Booking appointment...",
        }
      );
      setModalOpen(false);
    } catch (error) {
      return error;
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formDetails.date || !formDetails.time || !formDetails.age || 
        !formDetails.gender || !formDetails.number) {
      return toast.error("Please fill all required fields");
    }
    
    // Show payment method selection
    setShowPaymentStep(true);
  };

  const onUpload = async (element) => {
    if (!element) return;
    setLoading(true);
    if (element.type === "application/pdf") {
      const data = new FormData();
      data.append("report", element);
      
      try {
        const response = await axios.post("/appointment/upload-report", data, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        
        console.log("Upload result:", response.data); // Debug log
        
        setFormDetails(prev => ({
          ...prev,
          report: response.data.url
        }));
        toast.success("Report uploaded successfully!");
      } catch (error) {
        console.error("Upload error:", error);
        toast.error("Error uploading report");
      }
      setLoading(false);
    } else {
      setLoading(false);
      toast.error("Please select a PDF file");
    }
  };

  return (
    <>
      <div className="modal flex-center">
        <div className="modal__content">
          <h2 className="page-heading">Book Appointment</h2>
          <IoMdClose
            onClick={() => {
              setModalOpen(false);
            }}
            className="close-btn"
          />
          
          {!showPaymentStep ? (
            // Appointment Form
            <div className="register-container flex-center book">
              <form className="register-form">
                <input
                  type="date"
                  name="date"
                  className="form-input"
                  value={formDetails.date}
                  onChange={inputChange}
                  required
                />
                <input
                  type="time"
                  name="time"
                  className="form-input"
                  value={formDetails.time}
                  onChange={inputChange}
                  required
                />
               <input
                type="number"
                name="age"
                placeholder="Age"
                className="form-input"
                value={formDetails.age}
                onChange={inputChange}
                required
              />
              <input
                type="text"
                name="bloodGroup"
                placeholder="Blood Group (Optional)"
                className="form-input"
                value={formDetails.bloodGroup}
                onChange={inputChange}
              />
              <select
                name="gender"
                className="form-input"
                value={formDetails.gender}
                onChange={inputChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <input
                type="number"
                name="number"
                placeholder="Mobile Number"
                className="form-input"
                value={formDetails.number}
                onChange={inputChange}
                required
              />
              <textarea
                name="familyDiseases"
                placeholder="Family Diseases"
                className="form-input"
                value={formDetails.familyDiseases}
                onChange={inputChange}
              ></textarea>
              <div className="file-upload-section">
                <label htmlFor="report" className="file-label">
                  Upload Medical Report (PDF Only)
                </label>
                <input
                  type="file"
                  name="report"
                  id="report"
                  accept=".pdf"
                  onChange={(e) => onUpload(e.target.files[0])}
                  className="form-input file-input"
                />
              </div>

              <button
                type="submit"
                className="btn form-btn"
                onClick={handleFormSubmit}
              >
                Continue to Payment
              </button>
              </form>
            </div>
          ) : (
            // Payment Method Selection
            <div className="register-container flex-center book">
              <h3>Select Payment Method</h3>
              <div className="payment-methods">
                <button
                  className={`btn payment-btn ${paymentMethod === "Cash on Checkup" ? "selected" : ""}`}
                  onClick={() => handlePaymentMethodSelect("Cash on Checkup")}
                >
                  Cash on Checkup
                </button>
                <button
                  className={`btn payment-btn ${paymentMethod === "Card Payment" ? "selected" : ""}`}
                  onClick={() => handlePaymentMethodSelect("Card Payment")}
                >
                  Card Payment
                </button>
              </div>
              
              {paymentMethod === "Card Payment" && (
                <div className="card-payment-form">
                  <h4>Enter Card Details</h4>
                  <input
                    type="text"
                    name="cardNumber"
                    placeholder="Card Number"
                    className="form-input"
                    value={cardDetails.cardNumber}
                    onChange={cardInputChange}
                    maxLength="19"
                  />
                  <div className="card-row">
                    <input
                      type="text"
                      name="expiryDate"
                      placeholder="MM/YY"
                      className="form-input"
                      value={cardDetails.expiryDate}
                      onChange={cardInputChange}
                      maxLength="5"
                    />
                    <input
                      type="text"
                      name="cvv"
                      placeholder="CVV"
                      className="form-input"
                      value={cardDetails.cvv}
                      onChange={cardInputChange}
                      maxLength="3"
                    />
                  </div>
                  <input
                    type="text"
                    name="cardholderName"
                    placeholder="Cardholder Name"
                    className="form-input"
                    value={cardDetails.cardholderName}
                    onChange={cardInputChange}
                  />
                </div>
              )}
              
              <div className="payment-actions">
                <button
                  className="btn form-btn"
                  onClick={processPayment}
                >
                  {paymentMethod === "Card Payment" ? "Pay & Book" : "Book Appointment"}
                </button>
                <button
                  className="btn secondary-btn"
                  onClick={() => setShowPaymentStep(false)}
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default BookAppointment;
