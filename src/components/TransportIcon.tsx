import { useEffect, useRef } from 'react';
import {
  Bike,
  Bus,
  Car,
  Footprints,
  Motorbike,
  Plane,
  Ship,
  TrainFront,
  TramFront,
  Truck,
} from 'lucide-react';
import type { TransportType } from '../types/travel';

interface TransportIconProps {
  type: TransportType;
  className?: string;
}

export function TransportIcon({ type, className = 'w-4 h-4' }: TransportIconProps) {
  switch (type) {
    case 'plane':
      return <Plane className={className} />;
    case 'suv':
      return <Car className={className} />;
    case 'pickup':
      return <Truck className={className} />;
    case 'train':
      return <TrainFront className={className} />;
    case 'tram':
      return <TramFront className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'motorcycle':
      return <Motorbike className={className} />;
    case 'bicycle':
      return <Bike className={className} />;
    case 'walk':
      return <Footprints className={className} />;
    case 'ship':
      return <Ship className={className} />;
    default:
      return <Car className={className} />;
  }
}

function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
  return `rgb(${r},${g},${b})`;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return r * 0.299 + g * 0.587 + b * 0.114 > 195;
}

/**
 * Draws a rich, large, multi-layered animated vehicle silhouette in the user's chosen color.
 * Supports dynamic scaling (grow/shrink along travel), suspension bounce, shadows, and wake/contrail effects.
 */
export function drawCanvasVehicle(
  ctx: CanvasRenderingContext2D,
  type: TransportType,
  x: number,
  y: number,
  angleDeg: number,
  scale: number,
  bodyColor: string,
  motionPhase = 0,
  showShadow = true
) {
  const darkBody = shadeColor(bodyColor, -26);
  const lightBody = shadeColor(bodyColor, 24);
  const outlineColor = isLightHex(bodyColor) ? '#33414A' : 'rgba(255,255,255,0.92)';
  const glassColor = '#CBE9F5';
  const glassShade = '#8EC4DE';
  const wheelColor = '#1E272B';
  const rimColor = '#DCE4E8';

  const s = scale;
  const isAir = type === 'plane';
  const isWater = type === 'ship';
  const bounce =
    isAir
      ? 0
      : isWater
      ? Math.sin(motionPhase * 5) * 2.2 * s
      : Math.abs(Math.sin(motionPhase * 9)) * 2.1 * s;
  const tilt = isWater ? Math.sin(motionPhase * 3.5) * 0.05 : 0;

  // Ground shadow grows farther & softer as plane climbs (scale increases)
  if (showShadow) {
    ctx.save();
    const shadowOffsetX = isAir ? 14 * s : 0;
    const shadowOffsetY = isAir ? 22 * s : 13 * s;
    const shadowRx = isAir ? 22 * s : 24 * s;
    const shadowRy = isAir ? 11 * s : 6.5 * s;
    ctx.translate(x + shadowOffsetX, y + shadowOffsetY);
    if (isAir) ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = isAir ? 'rgba(10, 20, 25, 0.22)' : 'rgba(10, 20, 25, 0.28)';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y - bounce);

  // Subtle ambient halo behind the vehicle for clear figure-ground separation over map coastlines
  ctx.beginPath();
  ctx.arc(0, 0, 28 * s, 0, Math.PI * 2);
  ctx.fillStyle = isLightHex(bodyColor)
    ? 'rgba(20, 32, 38, 0.14)'
    : 'rgba(255, 255, 255, 0.24)';
  ctx.fill();

  if (isAir) {
    ctx.rotate((angleDeg * Math.PI) / 180);
  } else {
    ctx.rotate(tilt);
    if (Math.abs(angleDeg) > 90) {
      ctx.scale(-1, 1);
    }
  }

  const drawWheel = (wx: number, wy: number, r: number) => {
    ctx.beginPath();
    ctx.arc(wx * s, wy * s, r * s, 0, Math.PI * 2);
    ctx.fillStyle = wheelColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx * s, wy * s, r * 0.48 * s, 0, Math.PI * 2);
    ctx.fillStyle = rimColor;
    ctx.fill();
    // Rotating spoke line
    const spokeA = motionPhase * 12;
    ctx.strokeStyle = wheelColor;
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.moveTo(
      wx * s + Math.cos(spokeA) * r * 0.42 * s,
      wy * s + Math.sin(spokeA) * r * 0.42 * s
    );
    ctx.lineTo(
      wx * s - Math.cos(spokeA) * r * 0.42 * s,
      wy * s - Math.sin(spokeA) * r * 0.42 * s
    );
    ctx.stroke();
  };

  switch (type) {
    case 'plane': {
      // Contrail wisps behind wing tips
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22 * s, -8 * s);
      ctx.lineTo(-42 * s - (motionPhase % 1) * 10 * s, -9 * s);
      ctx.moveTo(-22 * s, 8 * s);
      ctx.lineTo(-42 * s - (motionPhase % 1) * 10 * s, 9 * s);
      ctx.stroke();
      ctx.restore();

      // Main swept wings
      ctx.beginPath();
      ctx.moveTo(7 * s, 0);
      ctx.lineTo(-10 * s, -26 * s);
      ctx.lineTo(-16 * s, -26 * s);
      ctx.lineTo(-7 * s, -3 * s);
      ctx.lineTo(-7 * s, 3 * s);
      ctx.lineTo(-16 * s, 26 * s);
      ctx.lineTo(-10 * s, 26 * s);
      ctx.closePath();
      ctx.fillStyle = darkBody;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();

      // Engine pods
      ctx.fillStyle = '#E5EBF0';
      ctx.beginPath();
      ctx.roundRect(-2 * s, -14 * s, 9 * s, 4.2 * s, 2 * s);
      ctx.roundRect(-2 * s, 9.8 * s, 9 * s, 4.2 * s, 2 * s);
      ctx.fill();

      // Tail stabilizer
      ctx.beginPath();
      ctx.moveTo(-16 * s, 0);
      ctx.lineTo(-24 * s, -11 * s);
      ctx.lineTo(-27 * s, -11 * s);
      ctx.lineTo(-22 * s, 0);
      ctx.lineTo(-27 * s, 11 * s);
      ctx.lineTo(-24 * s, 11 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();

      // Fuselage
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 * s, 5.6 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();

      // Top highlight stripe
      ctx.beginPath();
      ctx.ellipse(2 * s, -1.5 * s, 17 * s, 1.8 * s, 0, 0, Math.PI * 2);
      ctx.fillStyle = lightBody;
      ctx.fill();

      // Cockpit windshield
      ctx.beginPath();
      ctx.moveTo(15 * s, -2.5 * s);
      ctx.quadraticCurveTo(21 * s, 0, 15 * s, 2.5 * s);
      ctx.closePath();
      ctx.fillStyle = glassColor;
      ctx.fill();
      break;
    }

    case 'car': {
      // Lower body
      ctx.beginPath();
      ctx.moveTo(-24 * s, 6 * s);
      ctx.lineTo(-24 * s, -2 * s);
      ctx.quadraticCurveTo(-20 * s, -4 * s, -14 * s, -4.5 * s);
      ctx.lineTo(-8 * s, -13 * s);
      ctx.quadraticCurveTo(2 * s, -14.5 * s, 10 * s, -12 * s);
      ctx.lineTo(15 * s, -4.5 * s);
      ctx.lineTo(23 * s, -2.2 * s);
      ctx.quadraticCurveTo(26 * s, 0, 25 * s, 6 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // Side windows
      ctx.fillStyle = glassColor;
      ctx.beginPath();
      ctx.moveTo(-11 * s, -4 * s);
      ctx.lineTo(-6.5 * s, -10.8 * s);
      ctx.lineTo(1 * s, -11 * s);
      ctx.lineTo(1 * s, -4 * s);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = glassShade;
      ctx.beginPath();
      ctx.moveTo(2.8 * s, -4 * s);
      ctx.lineTo(2.8 * s, -10.8 * s);
      ctx.lineTo(8.5 * s, -10 * s);
      ctx.lineTo(12.8 * s, -4 * s);
      ctx.closePath();
      ctx.fill();

      // Headlight & tail light
      ctx.fillStyle = '#FFF5B8';
      ctx.beginPath();
      ctx.roundRect(21 * s, -1 * s, 4 * s, 3 * s, 1.2 * s);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.roundRect(-24.5 * s, -1 * s, 3.2 * s, 3 * s, 1 * s);
      ctx.fill();

      // Highlight strip
      ctx.fillStyle = lightBody;
      ctx.fillRect(-19 * s, 0.5 * s, 36 * s, 1.8 * s);

      drawWheel(-14, 7.2, 6.2);
      drawWheel(14, 7.2, 6.2);
      break;
    }

    case 'suv': {
      // Boxy modern SUV silhouette
      ctx.beginPath();
      ctx.moveTo(-25 * s, 6.5 * s);
      ctx.lineTo(-25 * s, -11 * s);
      ctx.quadraticCurveTo(-24 * s, -15 * s, -19 * s, -15 * s);
      ctx.lineTo(6 * s, -15 * s);
      ctx.lineTo(13 * s, -5 * s);
      ctx.lineTo(24 * s, -3 * s);
      ctx.quadraticCurveTo(26.5 * s, 0, 26 * s, 6.5 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // Roof rack
      ctx.strokeStyle = '#33414A';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-19 * s, -17 * s);
      ctx.lineTo(3 * s, -17 * s);
      ctx.stroke();

      // 3 cabin windows
      ctx.fillStyle = glassColor;
      ctx.beginPath();
      ctx.roundRect(-21 * s, -12.5 * s, 8.5 * s, 7.2 * s, 1.4 * s);
      ctx.roundRect(-10.8 * s, -12.5 * s, 8.5 * s, 7.2 * s, 1.4 * s);
      ctx.fill();
      ctx.fillStyle = glassShade;
      ctx.beginPath();
      ctx.moveTo(-0.5 * s, -12.5 * s);
      ctx.lineTo(5 * s, -12.5 * s);
      ctx.lineTo(10.5 * s, -5.3 * s);
      ctx.lineTo(-0.5 * s, -5.3 * s);
      ctx.closePath();
      ctx.fill();

      // Cladding & bumper
      ctx.fillStyle = darkBody;
      ctx.fillRect(-24 * s, 2.5 * s, 49 * s, 3.2 * s);

      // Headlight
      ctx.fillStyle = '#FFF5B8';
      ctx.fillRect(21.5 * s, -1.2 * s, 4 * s, 3.2 * s);

      drawWheel(-14.5, 7.5, 7.2);
      drawWheel(15, 7.5, 7.2);
      break;
    }

    case 'pickup': {
      // Flatbed + cab
      ctx.beginPath();
      ctx.moveTo(-26 * s, 6.5 * s);
      ctx.lineTo(-26 * s, -4.5 * s);
      ctx.lineTo(-6 * s, -4.5 * s);
      ctx.lineTo(-6 * s, -14.5 * s);
      ctx.lineTo(9 * s, -14.5 * s);
      ctx.lineTo(15 * s, -5 * s);
      ctx.lineTo(25 * s, -3 * s);
      ctx.quadraticCurveTo(27 * s, 0, 26.5 * s, 6.5 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // Dark cargo bed lip
      ctx.fillStyle = darkBody;
      ctx.fillRect(-25 * s, -5 * s, 19 * s, 2.6 * s);

      // Roll bar
      ctx.strokeStyle = '#33414A';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-7 * s, -4.5 * s);
      ctx.lineTo(-10 * s, -13.5 * s);
      ctx.moveTo(-10 * s, -13.5 * s);
      ctx.lineTo(-15 * s, -4.5 * s);
      ctx.stroke();

      // Cab window
      ctx.fillStyle = glassColor;
      ctx.beginPath();
      ctx.moveTo(-3 * s, -12 * s);
      ctx.lineTo(7.5 * s, -12 * s);
      ctx.lineTo(12.2 * s, -5 * s);
      ctx.lineTo(-3 * s, -5 * s);
      ctx.closePath();
      ctx.fill();

      // Headlight
      ctx.fillStyle = '#FFF5B8';
      ctx.fillRect(22 * s, -1.5 * s, 4 * s, 3.2 * s);

      drawWheel(-15.5, 7.6, 7.4);
      drawWheel(15.5, 7.6, 7.4);
      break;
    }

    case 'train': {
      // Sleek aerodynamic high-speed locomotive
      ctx.beginPath();
      ctx.moveTo(-26 * s, 7 * s);
      ctx.lineTo(-26 * s, -11 * s);
      ctx.lineTo(12 * s, -11 * s);
      ctx.quadraticCurveTo(26 * s, -7 * s, 28 * s, 2.5 * s);
      ctx.lineTo(25 * s, 7 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // White stripe
      ctx.fillStyle = lightBody;
      ctx.fillRect(-25 * s, 0.2 * s, 48 * s, 3 * s);

      // Passenger windows + angled cab glass
      ctx.fillStyle = glassColor;
      ctx.beginPath();
      ctx.roundRect(-22 * s, -8.2 * s, 7.5 * s, 6 * s, 1.2 * s);
      ctx.roundRect(-12 * s, -8.2 * s, 7.5 * s, 6 * s, 1.2 * s);
      ctx.roundRect(-2 * s, -8.2 * s, 7.5 * s, 6 * s, 1.2 * s);
      ctx.fill();
      ctx.fillStyle = glassShade;
      ctx.beginPath();
      ctx.moveTo(8 * s, -8.2 * s);
      ctx.lineTo(14 * s, -8.2 * s);
      ctx.quadraticCurveTo(21 * s, -6 * s, 23 * s, -1.5 * s);
      ctx.lineTo(8 * s, -1.5 * s);
      ctx.closePath();
      ctx.fill();

      drawWheel(-16, 8, 4.4);
      drawWheel(-6, 8, 4.4);
      drawWheel(12, 8, 4.4);
      break;
    }

    case 'tram': {
      // Overhead pantograph arm
      ctx.strokeStyle = '#33414A';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-4 * s, -13 * s);
      ctx.lineTo(2 * s, -21 * s);
      ctx.lineTo(-4 * s, -21 * s);
      ctx.moveTo(-9 * s, -21 * s);
      ctx.lineTo(8 * s, -21 * s);
      ctx.stroke();

      // Symmetric tram body
      ctx.beginPath();
      ctx.roundRect(-24 * s, -13 * s, 48 * s, 21 * s, 5 * s);
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      // Stripe
      ctx.fillStyle = lightBody;
      ctx.fillRect(-23 * s, 1 * s, 46 * s, 2.8 * s);

      // Large panoramic windows
      ctx.fillStyle = glassColor;
      for (const wx of [-19, -9, 1, 11]) {
        ctx.beginPath();
        ctx.roundRect(wx * s, -9.5 * s, 8 * s, 8.2 * s, 1.5 * s);
        ctx.fill();
      }

      drawWheel(-13, 9, 4.2);
      drawWheel(13, 9, 4.2);
      break;
    }

    case 'bus': {
      ctx.beginPath();
      ctx.roundRect(-26 * s, -13.5 * s, 52 * s, 21 * s, 4 * s);
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();

      ctx.fillStyle = glassColor;
      for (const wx of [-22, -11, 0, 11]) {
        ctx.beginPath();
        ctx.roundRect(wx * s, -10.5 * s, 9 * s, 8 * s, 1.4 * s);
        ctx.fill();
      }
      ctx.fillStyle = '#FFF5B8';
      ctx.fillRect(23 * s, 2 * s, 3 * s, 3 * s);

      drawWheel(-14.5, 8.2, 5.8);
      drawWheel(14.5, 8.2, 5.8);
      break;
    }

    case 'motorcycle': {
      drawWheel(-14, 5, 7);
      drawWheel(14, 5, 7);
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12 * s, 2 * s);
      ctx.lineTo(-2 * s, -6 * s);
      ctx.lineTo(10 * s, -4 * s);
      ctx.lineTo(14 * s, 5 * s);
      ctx.stroke();

      // Seat & tank
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.roundRect(-10 * s, -9 * s, 16 * s, 6 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.3 * s;
      ctx.stroke();

      // Handlebar
      ctx.strokeStyle = '#1E272B';
      ctx.lineWidth = 2.6 * s;
      ctx.beginPath();
      ctx.moveTo(8 * s, -5 * s);
      ctx.lineTo(6 * s, -13 * s);
      ctx.lineTo(11 * s, -13 * s);
      ctx.stroke();
      break;
    }

    case 'bicycle': {
      drawWheel(-14, 5, 7.2);
      drawWheel(14, 5, 7.2);
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 3.2 * s;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-14 * s, 5 * s);
      ctx.lineTo(-2 * s, -7 * s);
      ctx.lineTo(10 * s, -7 * s);
      ctx.lineTo(14 * s, 5 * s);
      ctx.moveTo(-2 * s, -7 * s);
      ctx.lineTo(0, 5 * s);
      ctx.lineTo(-14 * s, 5 * s);
      ctx.moveTo(10 * s, -7 * s);
      ctx.lineTo(0, 5 * s);
      ctx.stroke();
      ctx.strokeStyle = '#1E272B';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(9 * s, -11 * s);
      ctx.lineTo(13 * s, -11 * s);
      ctx.moveTo(-5 * s, -9.5 * s);
      ctx.lineTo(0, -9.5 * s);
      ctx.stroke();
      break;
    }

    case 'ship': {
      // Water wake ripples behind stern
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      const wOff = (motionPhase % 1) * 6 * s;
      ctx.beginPath();
      ctx.moveTo(-24 * s, 9 * s);
      ctx.lineTo(-34 * s - wOff, 11 * s);
      ctx.moveTo(-22 * s, 14 * s);
      ctx.lineTo(-30 * s - wOff, 16 * s);
      ctx.stroke();

      // Cabin superstructure
      ctx.fillStyle = '#F7F9FA';
      ctx.beginPath();
      ctx.roundRect(-14 * s, -11 * s, 24 * s, 11 * s, 2.5 * s);
      ctx.fill();
      ctx.strokeStyle = '#33414A';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();

      // Funnel
      ctx.fillStyle = bodyColor;
      ctx.fillRect(-10 * s, -18 * s, 7 * s, 7 * s);

      // Portholes
      ctx.fillStyle = glassShade;
      for (const px of [-8, -1, 6]) {
        ctx.beginPath();
        ctx.arc(px * s, -5.5 * s, 2.1 * s, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hull
      ctx.beginPath();
      ctx.moveTo(-23 * s, 9 * s);
      ctx.lineTo(18 * s, 9 * s);
      ctx.lineTo(27 * s, -2 * s);
      ctx.lineTo(-20 * s, -1 * s);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();
      break;
    }

    default: {
      // Animated walking person
      const swing = Math.sin(motionPhase * 10) * 6 * s;
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.arc(0, -14 * s, 5.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 4.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -8 * s);
      ctx.lineTo(-1 * s, 3 * s);
      ctx.lineTo(-1 * s - swing, 14 * s);
      ctx.moveTo(-1 * s, 3 * s);
      ctx.lineTo(-1 * s + swing, 14 * s);
      ctx.moveTo(-swing * 0.7, -1 * s);
      ctx.lineTo(0, -6 * s);
      ctx.lineTo(swing * 0.7, -1 * s);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

interface VehiclePreviewProps {
  type: TransportType;
  color: string;
  animate?: boolean;
  className?: string;
}

/** Live animated vehicle preview rendered using the exact same canvas illustration engine. */
export function VehiclePreview({
  type,
  color,
  animate = true,
  className = 'h-24 w-full',
}: VehiclePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle motion ground track
      ctx.strokeStyle = 'rgba(100, 120, 130, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = animate ? elapsed * 38 : 0;
      ctx.beginPath();
      ctx.moveTo(28, h * 0.68);
      ctx.lineTo(w - 28, h * 0.68);
      ctx.stroke();
      ctx.setLineDash([]);

      // Smooth breathing grow/shrink preview
      const scaleBreath = animate ? 1.55 + Math.sin(elapsed * 2.4) * 0.18 : 1.55;
      drawCanvasVehicle(
        ctx,
        type,
        w / 2,
        h * 0.48,
        type === 'plane' ? -10 : 0,
        scaleBreath,
        color,
        animate ? elapsed : 0,
        true
      );

      if (animate) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [type, color, animate]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={140}
      className={className}
    />
  );
}
