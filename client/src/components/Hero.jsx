import React from "react";
import image from "../images/heroimg.jpg";
import "../styles/hero.css";

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>
          Your Health, <br />
          Our Responsibility
        </h1>
        <p>
          At our System, we understand that your health is your most valuable 
          asset.That's why we’ve built a platform that makes healthcare more accessible,
          convenient, and secure than ever before.Whether you need to consult a specialist,
          book a follow-up, or simply get a prescription refill, our system connects you with
          verified medical professionals in just a few clicks. No long queues. No waiting rooms.
           Just care that comes to you — right when you need it.

        </p>
      </div>
      <div className="hero-img">
        <img
          src={image}
          alt="hero"
        />
      </div>
    </section>
  );
};

export default Hero;
