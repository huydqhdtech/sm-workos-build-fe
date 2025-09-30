import { ApiAuto } from "@/auto"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const choiceAvatarUser = async ({ file, folder }: { file: Blob; folder: string }) => {
    const response = await ApiAuto.iam.auth.authControllerProcessForm(file, folder);
    return response.data;
};

const useChoiceAvatarUser = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: choiceAvatarUser,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.UserAvatar] });
        },
        onError: (error) => {
            console.error("Error uploading avatar:", error);
        }
    })
    return { mutate, isPending };
}
export { useChoiceAvatarUser };