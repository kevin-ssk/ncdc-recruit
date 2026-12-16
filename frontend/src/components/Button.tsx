import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'outline' | 'secondary' | 'icon' | 'menu';
type ButtonSize = 'wide' | 'compact' | 'icon' | 'menu';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  children?: ReactNode;
}

function Button({
  variant = 'primary',
  size = 'wide',
  icon,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const classes = [
    'button',
    `button--${variant}`,
    ...(size === variant ? [] : [`button--${size}`]),
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} {...props}>
      {icon && <img className="button-icon" src={icon} alt="" />}
      {children !== undefined && children !== null && (
        <span className="button-label">{children}</span>
      )}
    </button>
  );
}

export default Button;
