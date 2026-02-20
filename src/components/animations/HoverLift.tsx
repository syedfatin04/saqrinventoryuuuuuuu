import { motion } from "framer-motion";

interface HoverLiftProps {
  children: React.ReactNode;
  liftDistance?: number;
  scaleOnTap?: number;
  className?: string;
}

export const HoverLift: React.FC<HoverLiftProps> = ({ 
  children, 
  liftDistance = 5,
  scaleOnTap = 0.98,
  className = "" 
}) => {
  return (
    <motion.div
      whileHover={{ 
        y: -liftDistance, 
        transition: { duration: 0.2 } 
      }}
      whileTap={{ 
        scale: scaleOnTap 
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
