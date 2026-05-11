import React, { useEffect, useRef } from "react";
// @ts-ignore
import anime from "animejs";
import "./AnimatedBox.css";

interface Props {
  peso: string;
}

export const AnimatedBox: React.FC<Props> = ({ peso }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const weightRef = useRef<HTMLDivElement>(null);
  const prevPeso = useRef<string>(peso);

  useEffect(() => {
    // Initial floating animation for the box
    anime({
      targets: boxRef.current,
      translateY: [-15, 15],
      rotateX: ["-20deg", "-25deg"],
      rotateY: ["-35deg", "-40deg"],
      duration: 3000,
      direction: "alternate",
      loop: true,
      easing: "easeInOutSine",
    });
  }, []);

  useEffect(() => {
    if (peso !== prevPeso.current && Number(peso) > 0) {
      const weightVal = Number(peso);
      // Calculate how much the box should squish based on the weight (max 50% squish)
      const squish = Math.max(0.5, 1 - weightVal * 0.015);

      // Stop ongoing weight and temporary box animations
      anime.remove(weightRef.current);

      // Create an animation timeline
      const tl = anime.timeline();

      tl.add({
        targets: weightRef.current,
        translateY: [-250, 0],
        opacity: [0, 1],
        duration: 400,
        easing: "easeInQuad",
      })
        .add(
          {
            targets: boxRef.current,
            scaleY: [1, squish, 1],
            scaleX: [1, 1 + (1 - squish) * 0.8, 1],
            duration: 700,
            easing: "easeOutElastic(1, .5)",
          },
          "-=50",
        )
        .add({
          targets: weightRef.current,
          opacity: [1, 0],
          translateY: [0, 50],
          duration: 300,
          easing: "easeOutQuad",
          delay: 600,
        });
    }
    prevPeso.current = peso;
  }, [peso]);

  return (
    <div className="animation-container">
      <div className="weight-element" ref={weightRef}>
        {Number(peso) > 0 ? `${peso} Kg` : ""}
      </div>
      <div className="box-element" ref={boxRef}>
        <div className="box-face box-top"></div>
        <div className="box-face box-front"></div>
        <div className="box-face box-right"></div>
      </div>
    </div>
  );
};
