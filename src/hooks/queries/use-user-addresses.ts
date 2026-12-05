import { useQuery } from "@tanstack/react-query";

import getUserAddresses from "@/actions/get-user-addresses";

export const getUseUserAddressesQueryKey = ["user-addresses"] as const;

export const useUserAddresses = (options?: {
  initialData?: Awaited<ReturnType<typeof getUserAddresses>>;
}) => {
  return useQuery({
    queryKey: getUseUserAddressesQueryKey,
    queryFn: () => getUserAddresses(),
    initialData: options?.initialData,
  });
};