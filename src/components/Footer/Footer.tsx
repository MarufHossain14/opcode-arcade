import { InlineLink } from "../InlineLink/InlineLink";
import "./Footer.style.scss";

export const Footer = () => {
  return (
    <div className="footer">
      By
      <InlineLink href="https://www.hmaruf.com/">Maruf</InlineLink>
    </div>
  );
};
