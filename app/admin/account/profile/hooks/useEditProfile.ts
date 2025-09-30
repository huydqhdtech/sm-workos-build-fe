import { ApiAuto } from "@/auto"
import { UpdateMeDto } from "@/auto/iam-service"
import { QUERY_KEY } from "@/constants/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const updatProfile = async (profileDto: UpdateMeDto) => {
    const response = await ApiAuto.iam.auth.authControllerCreate(profileDto);
    return response.data;
};

const useEditProfile = () => {
    const queryClient = useQueryClient();
    const { mutate, isPending } = useMutation({
        mutationFn: updatProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.Profile] });
        },
        onError: (error: any) => {
            console.error("Error updating profile:", error);
        }
    })
    return { mutate, isPending };
}

export default useEditProfile;