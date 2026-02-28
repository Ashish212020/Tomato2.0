const Skeleton = ({ className = '', variant = 'rectangular' }) => {
    const baseStyles = 'animate-pulse bg-gray-200';

    const variants = {
        rectangular: 'rounded-xl',
        circular: 'rounded-full',
        text: 'rounded-md',
    };

    return (
        <div className={`${baseStyles} ${variants[variant]} ${className}`} />
    );
};

export default Skeleton;
