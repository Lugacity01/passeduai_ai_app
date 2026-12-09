import type { ReactNode } from "react";
import { Modal, View } from "react-native";

import { colors } from "@/theme";

import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  icon?: IconName;
  tone?: "primary" | "danger";
  children?: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  /** Omit to make the dialog unskippable. */
  cancelLabel?: string;
  onCancel?: () => void;
  loading?: boolean;
}

/** A centred confirmation dialog. */
export function Dialog({
  visible,
  title,
  message,
  icon,
  tone = "primary",
  children,
  confirmLabel,
  onConfirm,
  cancelLabel,
  onCancel,
  loading = false,
}: DialogProps) {
  const danger = tone === "danger";

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onCancel ?? (() => {})}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-ink-900/50 px-6">
        <View
          accessibilityRole="alert"
          className="w-full max-w-sm gap-5 rounded-3xl bg-white p-6"
        >
          {icon ? (
            <View
              className={
                danger
                  ? "h-12 w-12 items-center justify-center rounded-2xl bg-danger-50"
                  : "h-12 w-12 items-center justify-center rounded-2xl bg-primary-50"
              }
            >
              <Icon
                name={icon}
                size={24}
                color={danger ? colors.danger[600] : colors.primary[700]}
              />
            </View>
          ) : null}
          <View className="gap-2">
            <Text weight="extrabold" className="text-xl tracking-tight">
              {title}
            </Text>
            {message ? (
              <Text className="text-sm leading-5 text-ink-600">{message}</Text>
            ) : null}
          </View>
          {children}
          <View className="gap-2.5">
            <Button
              label={confirmLabel}
              variant={danger ? "danger" : "primary"}
              size="md"
              loading={loading}
              onPress={onConfirm}
            />
            {cancelLabel && onCancel ? (
              <Button
                label={cancelLabel}
                variant="ghost"
                size="md"
                disabled={loading}
                onPress={onCancel}
              />
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
