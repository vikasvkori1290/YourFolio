import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING_PRESS } from './motion.js';

export function PasswordField({ signup }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input
        required
        minLength={8}
        type={visible ? 'text' : 'password'}
        name="password"
        autoComplete={signup ? 'new-password' : 'current-password'}
        aria-label="Password"
        placeholder="Password (8+ characters)"
        style={{ paddingRight: 46 }}
      />
      <motion.button
        type="button"
        className="absolute right-0 inset-y-0 w-11 grid place-items-center"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible(!visible)}
        whileTap={{ scale: 0.87 }}
        transition={SPRING_PRESS}
      >
        <motion.span
          key={String(visible)}
          initial={{ rotate: -20, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
        >
          <Icon size={18} />
        </motion.span>
      </motion.button>
    </div>
  );
}
