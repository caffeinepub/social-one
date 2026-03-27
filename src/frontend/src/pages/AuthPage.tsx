import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { MOCK_USERS } from "../data/mockData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSocialStore } from "../store/socialStore";

const features = [
  { icon: Users, label: "Follow people you love" },
  { icon: MessageCircle, label: "Join the conversation" },
  { icon: Heart, label: "Like & share moments" },
];

export default function AuthPage() {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const { setCurrentUser, currentUser } = useSocialStore();

  useEffect(() => {
    if (identity && !currentUser) {
      const principal = identity.getPrincipal().toString();
      const existing = MOCK_USERS.find((u) => u.id === principal);
      if (existing) {
        setCurrentUser(existing.id);
      } else {
        setCurrentUser("user_sarah");
      }
    }
  }, [identity, currentUser, setCurrentUser]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.93 0.04 160) 0%, oklch(0.93 0.03 220) 50%, oklch(0.91 0.04 280) 100%)",
      }}
    >
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-card rounded-3xl shadow-card p-8 text-center"
        >
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.76 0.2 152), oklch(0.74 0.15 175))",
            }}
          >
            <Zap className="w-8 h-8 text-white" />
          </motion.div>

          <h1 className="text-3xl font-bold text-foreground mb-2">
            Social One
          </h1>
          <p className="text-muted-foreground mb-8">
            Connect, share, and discover what matters to you.
          </p>

          {/* Features */}
          <div className="space-y-3 mb-8">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secondary"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.76 0.2 152 / 0.15), oklch(0.74 0.15 175 / 0.15))",
                    }}
                  >
                    <Icon
                      className="w-4 h-4"
                      style={{ color: "oklch(0.76 0.2 152)" }}
                    />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {feature.label}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="auth.primary_button"
            className="w-full h-12 rounded-xl font-semibold text-white"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.76 0.2 152), oklch(0.74 0.15 175))",
            }}
          >
            {isLoggingIn ? "Connecting…" : "Sign in to continue"}
          </Button>

          <p className="mt-4 text-xs text-muted-foreground">
            Powered by Internet Identity — secure and private.
          </p>
          <p
            className="mt-1 text-xs font-semibold"
            style={{ color: "oklch(0.60 0.22 320)" }}
          >
            Made by KUNAL MOTWANI
          </p>
        </motion.div>
      </div>
    </div>
  );
}
