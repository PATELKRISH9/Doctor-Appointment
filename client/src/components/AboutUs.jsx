import React from "react";
import image from "../images/aboutimg.jpg";

const AboutUs = () => {
  return (
    <>
      <section className="container">
        <h2 className="page-heading about-heading">About Us</h2>
        <div className="about">
          <div className="hero-img">
            <img
              src={image}
              alt="hero"
            />
          </div>
          <div className="hero-content">
            <p>
              our System makes healthcare easy and accessible.
             We connect patients with trusted doctors for quick and secure appointment bookings — anytime, anywhere.
             Our goal is to simplify your healthcare journey with technology you can trust.


            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default AboutUs;
