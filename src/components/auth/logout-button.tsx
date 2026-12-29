import { Button } from "@/components/ui/button";
import { logoutAction } from "@/server/auth/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="secondary">
        Dil
      </Button>
    </form>
  );
}
