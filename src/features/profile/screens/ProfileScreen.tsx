import { useMutation } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { router, type Href } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useState, type ReactNode } from "react";
import { Linking, Pressable, View } from "react-native";

import { SectionHeader, TabScreen } from "@/components/layout/TabScreen";
import { Button, Icon, Text, type IconName } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { LEGAL_URLS, SUPPORT } from "@/features/auth/constants";
import { editPrepHref, editSubjectsHref } from "@/features/student/editRoutes";
import {
  getAcademicProfile,
  initials,
  prepLabel,
  useStudentSubjects,
} from "@/features/student/student";
import { successHaptic } from "@/lib/haptics";
import { colors, gradients } from "@/theme";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <SectionHeader title={title} />
      <View className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
        {children}
      </View>
    </View>
  );
}

interface RowProps {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  /** Hides the divider under the last row in a group. */
  last?: boolean;
}

function Row({ icon, label, value, onPress, last }: RowProps) {
  const content = (
    <>
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary-50">
        <Icon name={icon} size={18} color={colors.primary[700]} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text weight="semibold" className="text-[15px]">
          {label}
        </Text>
        {value ? (
          <Text numberOfLines={1} className="text-[13px] text-ink-500">
            {value}
          </Text>
        ) : null}
      </View>
      {onPress ? (
        <Icon name="chevron-forward" size={18} color={colors.ink[300]} />
      ) : null}
    </>
  );

  const className = `flex-row items-center gap-3 px-4 py-3.5 ${
    last ? "" : "border-b border-ink-100"
  }`;

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      className={`${className} active:bg-ink-50`}
    >
      {content}
    </Pressable>
  ) : (
    <View className={className}>{content}</View>
  );
}

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const logoutMutation = useMutation({ mutationFn: logout });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  if (!user) return null;

  const profile = getAcademicProfile(user);
  const version = Constants.expoConfig?.version;

  const copyId = async () => {
    await Clipboard.setStringAsync(user.displayId);
    successHaptic();
    setCopied(true);
  };

  const open = (href: Href) => router.push(href);

  return (
    <TabScreen title="Profile">
      <View className="overflow-hidden rounded-3xl">
        <LinearGradient
          colors={gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 20 }}
        >
          <View className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <View className="flex-row items-center gap-4">
            <View className="h-16 w-16 items-center justify-center rounded-full border-2 border-white/30 bg-white/15">
              <Text weight="extrabold" className="text-xl text-white">
                {initials(user.fullName)}
              </Text>
            </View>
            <View className="flex-1 gap-0.5">
              <Text
                weight="extrabold"
                numberOfLines={1}
                className="text-lg text-white"
              >
                {user.fullName}
              </Text>
              <Text numberOfLines={1} className="text-sm text-white/70">
                {prepLabel(user)} student
              </Text>
            </View>
          </View>

          <View className="mt-5 flex-row items-center gap-3 rounded-2xl bg-white/10 p-3.5">
            <View className="flex-1">
              <Text
                weight="bold"
                className="text-[10px] uppercase tracking-[1.5px] text-accent-300"
              >
                CBT ID
              </Text>
              <Text
                weight="extrabold"
                selectable
                className="text-base tracking-wider text-white"
              >
                {user.displayId}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copy CBT ID"
              onPress={copyId}
              className="flex-row items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 active:bg-white/25"
            >
              <Icon
                name={copied ? "checkmark-circle" : "copy-outline"}
                size={15}
                color={colors.white}
              />
              <Text weight="semibold" className="text-xs text-white">
                {copied ? "Copied" : "Copy"}
              </Text>
            </Pressable>
          </View>
        </LinearGradient>
      </View>

      <Group title="Your studies">
        <Row
          icon="school-outline"
          label="Preparing for"
          value={prepLabel(user)}
          onPress={() => open(editPrepHref)}
        />
        {profile ? (
          <Row
            icon="business-outline"
            label="Target"
            value={`${profile.targetCourse} · ${profile.targetInstitution}`}
            onPress={() => open(editSubjectsHref(user))}
          />
        ) : null}
        <SubjectsRow />
      </Group>

      <Group title="Account">
        <Row icon="person-outline" label="Full name" value={user.fullName} />
        <Row icon="mail-outline" label="Email" value={user.email} />
        <Row icon="call-outline" label="Phone" value={user.phone} last />
      </Group>

      <Group title="Help">
        <Row
          icon="chatbubble-ellipses-outline"
          label="Email support"
          value={SUPPORT.email}
          onPress={() => Linking.openURL(`mailto:${SUPPORT.email}`)}
        />
        <Row
          icon="call-outline"
          label="Call support"
          value={SUPPORT.phoneDisplay}
          onPress={() => Linking.openURL(`tel:${SUPPORT.phoneDial}`)}
        />
        <Row
          icon="document-text-outline"
          label="Terms of service"
          onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.terms)}
        />
        <Row
          icon="shield-checkmark-outline"
          label="Privacy policy"
          onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.privacy)}
          last
        />
      </Group>

      <View className="gap-3">
        <Button
          label="Log out"
          variant="danger"
          leftIcon="log-out-outline"
          loading={logoutMutation.isPending}
          onPress={() => logoutMutation.mutate()}
        />
        {version ? (
          <Text className="text-center text-xs text-ink-400">
            PassEduAI v{version}
          </Text>
        ) : null}
      </View>
    </TabScreen>
  );
}

/** Separate so the subjects query only runs while Profile is mounted. */
function SubjectsRow() {
  const { user } = useAuth();
  const subjects = useStudentSubjects(user!);

  const value = subjects.isLoading
    ? "Loading…"
    : subjects.names.length
      ? subjects.names.join(", ")
      : "Not picked yet";

  return (
    <Row
      icon="book-outline"
      label="Subjects"
      value={value}
      onPress={() => router.push(editSubjectsHref(user!))}
      last
    />
  );
}
