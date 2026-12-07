import { FiGithub } from "react-icons/fi";
import { Button } from "../Button/Button";
import "./Header.style.scss";
import { ControlPanel, ControlPanelProps } from "../ControlPanel/ControlPanel";
import { FC } from "react";

type HeaderProps = ControlPanelProps;

export const Header: FC<HeaderProps> = (props) => {
  return (
    <div className="header">
      <div className="header__segment header__title">
        <img src={`${process.env.PUBLIC_URL}/logo192.png`} alt="" width={32} height={32} />
        Opcode Arcade
      </div>
      <div className="header__segment header__control-panel">
        <ControlPanel {...props}></ControlPanel>
      </div>
      <div className="header__segment header__github-link">
        <Button
          icon={<FiGithub fill="currentColor"></FiGithub>}
          onClick={() =>
            window.open("https://github.com/MarufHossain14", "_self")
          }
        >
          Maruf’s GitHub
        </Button>
      </div>
    </div>
  );
};
