import { useState, type ReactNode, type Ref } from "react";
import {
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from "react-native";

import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface TextFieldProps extends TextInputProps {
  label: string;
  icon?: IconName;
  error?: string | null;
  hint?: string;
  /** Rendered inside the field on the right, e.g. a show-password toggle. */
  accessory?: ReactNode;
  ref?: Ref<TextInputInstance>;
  containerClassName?: string;
}

export function TextField({
  label,
  icon,
  error,
  hint,
  accessory,
  containerClassName,
  editable = true,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  const iconColor = error
    ? colors.danger[500]
    : focused
      ? colors.primary[700]
      : colors.ink[400];

  return (
    <View className={cn("gap-2", containerClassName)}>
      <Text weight="semibold" className="text-sm text-ink-700">
        {label}
      </Text>

      <View
        className={cn(
          "h-14 flex-row items-center gap-3 rounded-2xl border-[1.5px] px-4",
          error
            ? "border-danger-300 bg-danger-50"
            : focused
              ? "border-primary-600 bg-white"
              : "border-ink-200 bg-ink-50",
          !editable && "opacity-60",
        )}
      >
        {icon ? <Icon name={icon} size={20} color={iconColor} /> : null}

        <TextInput
          accessibilityLabel={label}
          editable={editable}
          placeholderTextColor={colors.ink[400]}
          selectionColor={colors.primary[600]}
          className="h-full flex-1 font-jakarta-medium text-base text-ink-900"
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />

        {accessory}
      </View>

      {error ? (
        <View className="flex-row items-center gap-1.5">
          <Icon name="alert-circle" size={14} color={colors.danger[600]} />
          <Text weight="medium" className="flex-1 text-xs text-danger-600">
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text className="text-xs text-ink-500">{hint}</Text>
      ) : null}
    </View>
  );
}
