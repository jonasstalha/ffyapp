import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Leaf, ShieldCheck } from 'lucide-react-native';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'full' | 'icon' | 'text';
  color?: string;
  isDark?: boolean;
}

export default function Logo({ 
  size = 'medium', 
  variant = 'full', 
  color, 
  isDark = false 
}: LogoProps) {
  const getSizes = () => {
    switch (size) {
      case 'small':
        return { iconSize: 20, fontSize: 14, spacing: 6 };
      case 'large':
        return { iconSize: 40, fontSize: 24, spacing: 12 };
      default:
        return { iconSize: 28, fontSize: 18, spacing: 8 };
    }
  };

  const { iconSize, fontSize, spacing } = getSizes();
  const primaryColor = color || (isDark ? '#10B981' : '#059669');
  const textColor = color || (isDark ? '#FFFFFF' : '#0F172A');
  const secondaryColor = isDark ? '#34D399' : '#047857';

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing,
    },
    iconContainer: {
      position: 'relative',
      width: iconSize + 4,
      height: iconSize + 4,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandText: {
      fontSize: fontSize,
      fontWeight: '700',
      color: textColor,
      letterSpacing: -0.5,
    },
    tagline: {
      fontSize: fontSize * 0.6,
      fontWeight: '500',
      color: isDark ? '#94A3B8' : '#64748B',
      marginTop: 2,
    },
    textContainer: {
      flexDirection: 'column',
    },
  });

  const renderIcon = () => (
    <View style={styles.iconContainer}>
      {/* Main leaf icon */}
      <Leaf 
        size={iconSize} 
        color={primaryColor} 
        fill={primaryColor + '20'} 
      />
      {/* Shield overlay for industrial trust */}
      <ShieldCheck 
        size={iconSize * 0.5} 
        color={secondaryColor} 
        style={{
          position: 'absolute',
          bottom: -2,
          right: -2,
        }}
      />
    </View>
  );

  const renderText = () => (
    <View style={styles.textContainer}>
      <Text style={styles.brandText}>FruitsForYou</Text>
      {size !== 'small' && (
        <Text style={styles.tagline}>Industrial</Text>
      )}
    </View>
  );

  if (variant === 'icon') {
    return renderIcon();
  }

  if (variant === 'text') {
    return renderText();
  }

  return (
    <View style={styles.container}>
      {renderIcon()}
      {renderText()}
    </View>
  );
}