import styled, { createGlobalStyle } from 'styled-components';
import stationeryUrl from '../assets/stationery.webp';
import fontRegular from '../assets/cookie-run-400.woff';
import fontBold from '../assets/cookie-run-700.woff2';
import fontBlack from '../assets/cookie-run-900.woff2';

export const GlobalStyle = createGlobalStyle`
  :root{--ink:#67434e;--muted:#92717b;--pink:#f8c9d6;--rose:#a8456d;--cream:#fffbf4;--line:#edc8d2;--lav:#e9d9fa;}
  *{box-sizing:border-box;}
  body{margin:0;background:radial-gradient(ellipse at 8% 12%,#ffe1e9 0,transparent 45%),radial-gradient(ellipse at 97% 90%,#efe1fb 0,transparent 40%),#fffbf4;color:var(--ink);font-family:"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;line-height:1.65;min-height:100vh;}
  button{font:inherit;}
  input{font:inherit;}
  textarea{font:inherit;}
  button{cursor:pointer;color:inherit;}
  button:focus-visible{outline:3px solid #b98bc0;outline-offset:3px;}
  input:focus-visible{outline:3px solid #b98bc0;outline-offset:3px;}
  textarea:focus-visible{outline:3px solid #b98bc0;outline-offset:3px;}
  [hidden]{display:none!important;}
  @media (prefers-reduced-motion:reduce){*{transition:none!important;}}
  @font-face{font-family:'CookieRun';src:url(${fontRegular}) format('woff');font-style:normal;font-weight:400;font-display:swap;unicode-range:U+0000-DFFF,U+E00A-10FFFF;}
  @font-face{font-family:'CookieRun';src:url(${fontBold}) format('woff2');font-style:normal;font-weight:700;font-display:swap;unicode-range:U+0000-DFFF,U+E00A-10FFFF;}
  @font-face{font-family:'CookieRun';src:url(${fontBlack}) format('woff2');font-style:normal;font-weight:900;font-display:swap;unicode-range:U+0000-DFFF,U+E00A-10FFFF;}
  body{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-weight:400;letter-spacing:0;}
`;

export const Wrap = styled.div`
  max-width:1120px;margin:auto;padding:0 28px;
  @media (max-width:720px){padding:0 18px;}
`;

export const Header = styled.header`
  display:flex;justify-content:space-between;align-items:center;padding:22px 0;gap:16px;
  @media (max-width:720px){padding:15px 0;flex-wrap:wrap;justify-content:center;gap:3px;}
`;

export const Brand = styled.button`
  font-weight:900;letter-spacing:-.04em;font-size:20px;display:flex;align-items:center;gap:9px;background:none;border:none;padding:0;
  @media (max-width:720px){font-size:19px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:23px;font-weight:700;line-height:1.35;
  @media (max-width:720px){font-size:20px;}
`;

export const BrandStar = styled.span`
  color:#e1a353;font-size:25px;text-shadow:0 1px 0 white;
`;

export const NavLinks = styled.nav`
  display:flex;gap:8px;
  @media (max-width:720px){width:100%;justify-content:center;gap:3px;}
`;

export const NavLink = styled.button`
  border:0;background:transparent;border-radius:99px;padding:9px 13px;font-size:14px;font-weight:700;color:#815c6a;
  &:hover{background:#fce2e9;color:#a8456d;}
  &[aria-current="page"]{background:#fce2e9;color:#a8456d;}
  @media (max-width:720px){font-size:12px;padding:7px 10px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:14px;font-weight:700;line-height:1.5;
  @media (max-width:720px){font-size:12px;padding:7px 8px;}
`;

export const Hero = styled.div`
  display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:42px;padding:36px 0 52px;
  & h1{font-size:clamp(40px,6vw,67px);letter-spacing:-.08em;line-height:1.16;margin:12px 0 16px;color:#a84b70;text-shadow:0 2px 0 white;}
  @media (max-width:720px){grid-template-columns:1fr;gap:18px;padding:12px 0 34px;}
  @media (max-width:720px){& h1{font-size:44px;margin:3px 0 9px;}}
  & h1{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  & h1{font-size:clamp(42px,5.7vw,66px);font-weight:900;line-height:1.22;letter-spacing:-.04em;text-shadow:0 2px 0 #fff,0 4px 0 #f0d0dc;}
  @media (max-width:720px){& h1{font-size:clamp(36px,10vw,46px);}}
`;

export const Picture = styled.div`
  position:relative;
  @media (max-width:720px){order:-1;max-width:390px;margin:auto;width:78%;}
`;

export const HeroImage = styled.img`
  width:100%;display:block;border-radius:48% 48% 24% 24% / 34% 34% 18% 18%;box-shadow:0 18px 48px #bf829126;border:6px solid #fffaf6;
  @media (max-width:720px){border-width:4px;}
`;

export const HeroCopy = styled.div`
  text-align:left;
  @media (max-width:720px){text-align:center;}
`;

export const Year = styled.span`
  display:inline-flex;align-items:center;gap:8px;color:#a85c74;font-size:14px;font-weight:800;letter-spacing:1px;
  &:before{content:"✧";color:#dfa85d;font-size:18px;}
  &:after{content:"✧";color:#dfa85d;font-size:18px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:14px;font-weight:700;line-height:1.4;
`;

export const Intro = styled.p`
  font-size:19px;line-height:1.7;margin:0 0 27px;color:#8b5c6e;word-break:keep-all;
  @media (max-width:720px){font-size:16px;margin-bottom:17px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:19px;line-height:1.7;font-weight:400;
  @media (max-width:720px){font-size:16px;line-height:1.6;}
`;

export const CountBox = styled.div`
  border:1px dashed #edbacb;border-radius:23px;background:#fffaf7dd;padding:20px;max-width:460px;
  @media (max-width:720px){margin-left:auto;margin-right:auto;}
  @media (max-width:720px){padding:14px;}
`;

export const CountHead = styled.div`
  display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;font-weight:700;color:#99717d;
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:14px;font-weight:700;line-height:1.4;
  @media (max-width:720px){font-size:13px;}
`;

export const Dday = styled.span`
  font-size:29px;line-height:1.25;color:#a84b70;font-weight:900;letter-spacing:-1px;
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:29px;font-weight:900;
  @media (max-width:720px){font-size:24px;}
`;

export const CountGrid = styled.div`
  display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:13px;
`;

export const CountNumber = styled.div`
  background:#fff;box-shadow:0 2px 0 #f3dbe0;border-radius:11px;padding:6px 2px;text-align:center;font-size:23px;font-weight:800;line-height:1.35;color:#a65d7f;font-variant-numeric:tabular-nums;
  & small{display:block;font-size:11px;color:#9b7885;font-weight:600;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  & small{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  font-size:24px;font-weight:700;
  & small{font-size:12px;line-height:1.4;font-weight:400;}
`;

export const Actions = styled.div`
  display:grid;gap:11px;margin-top:22px;max-width:460px;
  @media (max-width:720px){margin-left:auto;margin-right:auto;}
  @media (max-width:720px){margin-top:15px;}
`;

export const Button = styled.button`
  border:1px solid transparent;border-radius:18px;padding:14px 18px;font-weight:800;background:#f7c7d6;color:#773d54;box-shadow:0 4px 0 #e4a9be;transition:transform .18s,box-shadow .18s;text-align:center;
  &:hover{transform:translateY(-2px);box-shadow:0 6px 0 #e4a9be;}
  &:active{transform:translateY(2px);box-shadow:0 1px 0 #e4a9be;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:18px;font-weight:700;line-height:1.45;
  @media (max-width:720px){font-size:16px;}
`;

export const SecondaryButton = styled(Button)`
  background:#f1e5fc;box-shadow:0 4px 0 #dfc9f0;color:#76578d;
  &:hover{box-shadow:0 6px 0 #dfc9f0;}
  &:active{box-shadow:0 1px 0 #dfc9f0;}
`;

export const Footer = styled.footer`
  border-top:1px solid #eed4dc;text-align:center;color:#9d7785;font-size:12px;padding:16px 0 26px;
  & a{color:inherit;text-decoration:underline;text-underline-offset:2px;}
`;

export const Panel = styled.section`
  max-width:780px;margin:0 auto 42px;
  @media (max-width:720px){margin-bottom:30px;}
`;

export const PageHead = styled.div`
  text-align:center;margin:15px 0 20px;
  & h1{color:#a84b70;margin:0;font-size:clamp(29px,5vw,42px);letter-spacing:-.06em;}
  & p{margin:5px 0;color:#92717b;}
  @media (max-width:720px){margin-top:10px;}
  & h1{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  & p{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  & h1{font-size:clamp(28px,4.9vw,40px);font-weight:900;letter-spacing:-.03em;}
  & p{font-size:16px;font-weight:400;line-height:1.6;}
  @media (max-width:720px){& p{font-size:15px;}}
`;

export const Paper = styled.div`
  position:relative;aspect-ratio:1086/1448;background-image:url('${stationeryUrl}');background-size:100% 100%;background-repeat:no-repeat;filter:drop-shadow(0 8px 18px #ac7e8b1c);width:100%;border-radius:12px;
  @media (max-width:720px){min-height:440px;aspect-ratio:auto;height:calc((100vw - 36px)*1.333);}
`;

export const PaperContent = styled.div`
  position:absolute;inset:13% 14% 14%;display:flex;flex-direction:column;gap:9px;
  @media (max-width:720px){inset:14% 14% 14%;gap:4px;}
  min-height:0;
`;

export const Question = styled.label`
  font-size:clamp(17px,3vw,25px);font-weight:800;line-height:1.5;color:#8c526b;word-break:keep-all;
  @media (max-width:720px){font-size:17px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:clamp(18px,3vw,26px);font-weight:700;line-height:1.45;
  @media (max-width:720px){font-size:19px;}
`;

export const Flavor = styled.div`
  font-size:13px;color:#a9839b;font-weight:700;
  @media (max-width:720px){font-size:11px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:14px;font-weight:400;line-height:1.4;
  @media (max-width:720px){font-size:12px;}
`;

export const TextArea = styled.textarea`
  width:100%;flex:1;min-height:0;background:transparent;border:0;border-radius:6px;padding:10px 3px;outline:none;resize:none;color:#5e4652;line-height:1.9;font-size:17px;
  &::placeholder{color:#ad929a;}
  &:focus-visible{outline:1px dashed #deb7c9;outline-offset:3px;}
  @media (max-width:720px){font-size:16px;line-height:1.7;padding-top:5px;}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  font-size:19px;font-weight:400;line-height:1.8;
  @media (max-width:720px){font-size:17px;}
`;

export const CharCount = styled.div`
  text-align:right;font-size:12px;color:#9b7b87;
`;

export const StepBar = styled.div`
  display:flex;gap:9px;justify-content:center;align-items:center;margin:0 0 12px;
`;

export const Candy = styled.button`
  border:0;background:none;padding:0;width:38px;height:38px;filter:grayscale(.7);opacity:.53;font-size:23px;transition:transform .2s;
  &[aria-current="step"]{filter:none;opacity:1;transform:scale(1.22);}
  &[data-complete="true"]{filter:none;opacity:1;}
`;

export const Controls = styled.div`
  display:flex;justify-content:space-between;gap:12px;margin-top:14px;
  & > button{flex:1;}
  @media (max-width:720px){& > button{padding:11px 7px;}}
`;

export const Note = styled.p`
  font-size:12px;color:#886c78;text-align:center;margin:14px 0;
`;

export const Card = styled.div`
  background:#fffaf7;border:1px solid #eed1d9;border-radius:26px;padding:28px;text-align:center;max-width:550px;margin:0 auto;
  & h2{margin:0 0 10px;color:#a84b70;letter-spacing:-.04em;}
  & p{color:#886773;}
  & > button{display:block;width:100%;margin-top:16px;}
  & img{width:min(100%,220px);border-radius:28px;}
  @media (max-width:720px){padding:20px;}
  & h2{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  & p{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  & h2{font-size:24px;font-weight:700;}
  & p{font-size:16px;font-weight:400;line-height:1.6;}
  @media (max-width:720px){& p{font-size:15px;}}
`;

export const PreviewBadge = styled.span`
  display:inline-block;font-size:12px;border-radius:30px;color:#806483;background:#efe2f6;padding:4px 11px;margin-top:5px;
`;

export const RibbonRow = styled.div`
  display:flex;justify-content:center;gap:12px;flex-wrap:wrap;
  
  
`;

export const Field = styled.div`
  display:flex;flex-direction:column;text-align:left;margin:12px 0;gap:4px;font-weight:700;
  & input{background:#fff;border:1px solid #e8c5d3;border-radius:13px;padding:10px 12px;width:100%;color:var(--ink);}
  font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;
  & input{font-family:'CookieRun','Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:0;}
  font-size:16px;font-weight:700;line-height:1.45;
  & input{font-size:16px;font-weight:400;line-height:1.6;}
`;

export const PreviewBanner = styled.div`
  display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;background:#fff6ec;border:1px solid #eedaca;border-radius:13px;padding:8px 13px;color:#815f52;font-size:13px;text-align:center;margin:0 auto 8px;max-width:780px;
`;

export const ClearDraft = styled.button`
  background:none;border:0;text-decoration:underline;color:#86586e;font:inherit;padding:2px;
`;

export const CandyProgress = styled.div`
  color:#a86d92;font-size:13px;text-align:center;
`;

export const RibbonChoice = styled.p`
  color:#8b6674;font-size:13px;
`;

export const RibbonResult = styled.div<{$color:string}>`
  border:4px solid ${p=>p.$color};border-radius:32px;display:block;width:min(100%,230px);margin:auto;overflow:hidden;
  && img{display:block;width:100%;border-radius:0;}
`;

export const OpenDate = styled.div`text-align:center;font-size:12px;color:#96717f;margin-top:12px;`;

export const RibbonSwatch = styled.button<{$color:string}>`
  width:44px;height:44px;background:${p=>p.$color};border:3px solid white;border-radius:50%;box-shadow:0 0 0 1px #d9b8c5;
  &[aria-pressed=true]{box-shadow:0 0 0 3px #a65d7f;}
`;
