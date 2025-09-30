import { ApiAuto } from "@/auto"
import { UpsertUserDto } from "@/auto/iam-service"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const createUser = async (userRequest: UpsertUserDto) => {
    const response = await ApiAuto.iam.user.userControllerCreate(userRequest);
    if (response.status !== 201) {
        throw new Error("Failed to create user");
    }
    return response.data;
}

const useCreateUser = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending} = useMutation({
        mutationFn: createUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Users] });
        },
        onError: (error) => {
            console.error("Error creating user:", error);
        },
    })
    return { mutate, isPending }
}
const updateUser = async (userRequest: UpsertUserDto) => {
    const response = await ApiAuto.iam.user.userControllerCreate(userRequest);
    return response.data;
}

const useUpdateUser = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending} = useMutation({
        mutationFn: updateUser,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Users] });
        },
        onError: (error) => {
            console.error("Error updating user:", error);
        },
    })
    return { mutate, isPending }
}
export { useCreateUser, useUpdateUser };