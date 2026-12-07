import { FC } from "react";
import "./Canvas.style.scss";
import { Backdrop } from "../Backdrop/Backdrop";

type CanvasProps = {
  canvasRef?: React.Ref<HTMLCanvasElement>;
  overlayMessage?: React.ReactNode;
  showResumeShortcut?: boolean;
};

export const Canvas: FC<CanvasProps> = ({
  canvasRef,
  overlayMessage,
  showResumeShortcut,
}) => {
  return (
    <Backdrop>
      <div className="canvas__frame">
        <div className="canvas__container">
          <canvas
            className="canvas"
            ref={canvasRef}
            width={64}
            height={32}
          ></canvas>
          {overlayMessage && (
            <div className="canvas__overlay">
              <div className="canvas__overlay-content">
                {overlayMessage}
                {showResumeShortcut && (
                  <p className="canvas__shortcut">
                    Press <kbd>Space</kbd> to resume
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Backdrop>
  );
};
